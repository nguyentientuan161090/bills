/**
 * Bill Service
 * Business logic for bill creation, calculation, and management
 */

import Bill from '../models/Bill.js';
import BillShare from '../models/BillShare.js';
import Adjustment from '../models/Adjustment.js';
import MeterReading from '../models/MeterReading.js';
import Room from '../models/Room.js';
import { calculateBillShares, validateBillCalculation } from './billCalculator.js';
import { getOrCreateDefaultHouse } from './roomService.js';

/**
 * Calculate consumption for period (delta from previous period)
 * Stores absolute meter reading, consumption = current - previous (or 0 if no previous)
 * @param {string} billingPeriod - YYYY-MM format
 * @param {string} houseId - House ID
 * @returns {Object} Map of roomId -> consumption (kWh used this period)
 */
async function calculateConsumptionForPeriod(billingPeriod, houseId) {
  // Get current period readings (absolute values)
  const currentReadings = await MeterReading.getByBillingPeriod(billingPeriod, houseId, 1000, 0);

  // Calculate previous month
  const [year, month] = billingPeriod.split('-');
  const prevMonth = parseInt(month) === 1 ? `${parseInt(year) - 1}-12` : `${year}-${String(parseInt(month) - 1).padStart(2, '0')}`;

  // Get previous period readings
  const prevReadings = await MeterReading.getByBillingPeriod(prevMonth, houseId, 1000, 0);
  const prevReadingsMap = {};
  prevReadings.forEach(reading => {
    prevReadingsMap[reading.room_id] = reading.reading_value;
  });

  // Calculate delta (consumption) for each room: current - previous (or current if no previous)
  const consumptionMap = {};
  currentReadings.forEach(reading => {
    const prevValue = prevReadingsMap[reading.room_id] || 0;
    consumptionMap[reading.room_id] = Math.max(0, reading.reading_value - prevValue);
  });

  return consumptionMap;
}

/**
 * Create bill with automatic calculation
 * @param {Object} data - { billing_period, electricity_total, water_total, electricity_total_kwh?, notes? }
 * @returns {Object} Created bill with calculated shares
 */
export async function createBill(data) {
  try {
    const house = await getOrCreateDefaultHouse();

    // Get all active rooms
    const rooms = await Room.getActiveByHouseId(house.id);
    if (rooms.length === 0) {
      throw new Error('No active rooms found');
    }

    // Get meter readings for billing period
    const readings = await MeterReading.getByBillingPeriod(data.billing_period, house.id, 1000, 0);

    // Calculate consumption (delta from previous period)
    const consumptionMap = await calculateConsumptionForPeriod(data.billing_period, house.id);

    // Build room readings map using consumption
    const roomReadingsMap = {};
    readings.forEach(reading => {
      if (!roomReadingsMap[reading.room_id]) {
        roomReadingsMap[reading.room_id] = { kwh: 0 };
      }
      roomReadingsMap[reading.room_id].kwh = consumptionMap[reading.room_id] || 0;
    });

    // Prepare room readings for calculation
    const roomReadings = rooms.map(room => ({
      roomId: room.id,
      kwh: roomReadingsMap[room.id]?.kwh || 0,
      occupantCount: room.occupant_count
    }));

    // Calculate total electricity kWh
    const totalElectricityKwh = data.electricity_total_kwh || roomReadings.reduce((sum, r) => sum + r.kwh, 0);

    // Validate calculation inputs
    const validationErrors = validateBillCalculation({
      totalElectricityCost: data.electricity_total,
      totalWaterCost: data.water_total,
      totalElectricityKwh,
      roomReadings
    });

    if (validationErrors.length > 0) {
      throw new Error(`Validation errors: ${validationErrors.join(', ')}`);
    }

    // Calculate shares
    const shares = calculateBillShares({
      totalElectricityCost: data.electricity_total,
      totalWaterCost: data.water_total,
      totalElectricityKwh,
      roomReadings
    });

    // Create bill
    const totalOccupants = roomReadings.reduce((sum, r) => sum + r.occupantCount, 0);
    const billData = {
      house_id: house.id,
      billing_period: data.billing_period,
      electricity_total: data.electricity_total,
      water_total: data.water_total,
      electricity_total_kwh: totalElectricityKwh,
      total_occupants: totalOccupants,
      notes: data.notes || null
    };

    const bill = await Bill.create(billData);

    // Delete old shares if bill was updated (not newly created)
    const oldShares = await BillShare.getByBillId(bill.id);
    await Promise.all(oldShares.map(share => BillShare.delete(share.id)));

    // Create bill shares
    const billShares = await Promise.all(
      shares.map(share => {
        const room = rooms.find(r => r.id === share.roomId);
        return BillShare.create({
          bill_id: bill.id,
          room_id: share.roomId,
          electricity_kwh: share.electricityKwh,
          electricity_price_per_kwh: share.electricityPricePerKwh,
          electricity_amount: share.electricityAmount,
          occupant_count: room.occupant_count,
          water_price_per_person: share.waterPricePerPerson,
          water_amount: share.waterAmount
        });
      })
    );

    return {
      bill,
      shares: billShares
    };
  } catch (err) {
    console.error('Error creating bill:', err);
    throw err;
  }
}

/**
 * Get bill by ID with shares and adjustments
 * @param {string} billId
 * @returns {Object} Bill with shares, adjustments, and meter readings
 */
export async function getBillWithDetails(billId) {
  try {
    const bill = await Bill.getById(billId);
    if (!bill) {
      return null;
    }

    const shares = await BillShare.getByBillId(billId);
    const adjustments = await Adjustment.getByBillId(billId);

    // Get meter readings for current and previous periods to show consumption formula
    const currentReadings = await MeterReading.getByBillingPeriod(bill.billing_period, bill.house_id, 1000, 0);

    const [year, month] = bill.billing_period.split('-');
    const prevMonth = parseInt(month) === 1 ? `${parseInt(year) - 1}-12` : `${year}-${String(parseInt(month) - 1).padStart(2, '0')}`;
    const prevReadings = await MeterReading.getByBillingPeriod(prevMonth, bill.house_id, 1000, 0);

    // Build readings map: { roomId: { current, previous } }
    const readingsMap = {};
    currentReadings.forEach(r => {
      readingsMap[r.room_id] = { current: r.reading_value };
    });
    prevReadings.forEach(r => {
      if (!readingsMap[r.room_id]) readingsMap[r.room_id] = {};
      readingsMap[r.room_id].previous = r.reading_value;
    });

    return {
      bill,
      shares,
      adjustments,
      meterReadings: readingsMap
    };
  } catch (err) {
    console.error('Error getting bill with details:', err);
    throw err;
  }
}

/**
 * Get all bills for house
 * @param {number} limit - Default 100
 * @param {number} offset - Default 0
 * @returns {Array<Object>} Bills
 */
export async function getAllBills(limit = 100, offset = 0) {
  try {
    const house = await getOrCreateDefaultHouse();
    return await Bill.getByHouseId(house.id, limit, offset);
  } catch (err) {
    console.error('Error getting all bills:', err);
    throw err;
  }
}

/**
 * Get bill for specific period
 * @param {string} billingPeriod - YYYY-MM format
 * @returns {Object} Bill or null
 */
export async function getBillByPeriod(billingPeriod) {
  try {
    const house = await getOrCreateDefaultHouse();
    return await Bill.getByHouseAndPeriod(house.id, billingPeriod);
  } catch (err) {
    console.error('Error getting bill by period:', err);
    throw err;
  }
}

/**
 * Update bill and recalculate shares if totals changed
 * @param {string} billId
 * @param {Object} data - { electricity_total?, water_total?, notes? }
 * @returns {Object} Updated bill with recalculated shares
 */
export async function updateBillWithRecalculation(billId, data) {
  try {
    const bill = await Bill.getById(billId);
    if (!bill) {
      throw new Error('Bill not found');
    }

    // Update bill with new totals
    const updatedBill = await Bill.update(billId, data);

    // Check if totals changed - if so, recalculate shares
    const totalChanged =
      (data.electricity_total && data.electricity_total !== bill.electricity_total) ||
      (data.water_total && data.water_total !== bill.water_total);

    if (totalChanged) {
      // Delete old shares
      const oldShares = await BillShare.getByBillId(billId);
      await Promise.all(oldShares.map(share => BillShare.delete(share.id)));

      // Get rooms and readings
      const rooms = await Room.getActiveByHouseId(bill.house_id);
      const readings = await MeterReading.getByBillingPeriod(bill.billing_period, bill.house_id, 1000, 0);

      // Calculate consumption (delta from previous period)
      const consumptionMap = await calculateConsumptionForPeriod(bill.billing_period, bill.house_id);

      // Build room readings map using consumption
      const roomReadingsMap = {};
      readings.forEach(reading => {
        if (!roomReadingsMap[reading.room_id]) {
          roomReadingsMap[reading.room_id] = { kwh: 0 };
        }
        roomReadingsMap[reading.room_id].kwh = consumptionMap[reading.room_id] || 0;
      });

      // Prepare room readings
      const roomReadings = rooms.map(room => ({
        roomId: room.id,
        kwh: roomReadingsMap[room.id]?.kwh || 0,
        occupantCount: room.occupant_count
      }));

      // Recalculate shares
      const totalElectricityKwh = bill.electricity_total_kwh || roomReadings.reduce((sum, r) => sum + r.kwh, 0);
      const shares = calculateBillShares({
        totalElectricityCost: updatedBill.electricity_total,
        totalWaterCost: updatedBill.water_total,
        totalElectricityKwh,
        roomReadings
      });

      // Create new shares
      const billShares = await Promise.all(
        shares.map(share => {
          const room = rooms.find(r => r.id === share.roomId);
          return BillShare.create({
            bill_id: billId,
            room_id: share.roomId,
            electricity_kwh: share.electricityKwh,
            electricity_price_per_kwh: share.electricityPricePerKwh,
            electricity_amount: share.electricityAmount,
            occupant_count: room.occupant_count,
            water_price_per_person: share.waterPricePerPerson,
            water_amount: share.waterAmount
          });
        })
      );

      return {
        bill: updatedBill,
        shares: billShares
      };
    } else {
      // No recalculation needed
      const shares = await BillShare.getByBillId(billId);
      return {
        bill: updatedBill,
        shares
      };
    }
  } catch (err) {
    console.error('Error updating bill with recalculation:', err);
    throw err;
  }
}

/**
 * Delete bill (cascade deletes shares and adjustments)
 * @param {string} billId
 */
export async function deleteBill(billId) {
  try {
    await Bill.delete(billId);
  } catch (err) {
    console.error('Error deleting bill:', err);
    throw err;
  }
}

/**
 * Get bill summary for room (share + adjustments + final amount)
 * @param {string} billId
 * @param {string} roomId
 * @returns {Object} Room bill summary
 */
export async function getRoomBillSummary(billId, roomId) {
  try {
    const share = await BillShare.getByBillAndRoom(billId, roomId);
    if (!share) {
      return null;
    }

    const adjustments = await Adjustment.getByBillAndRoom(billId, roomId);
    const adjustmentTotal = adjustments.reduce((sum, adj) => sum + adj.amount, 0);
    const finalAmount = share.subtotal + adjustmentTotal;

    // Calculate per-person amounts
    const occupantCount = share.occupant_count || 1;
    const electricityPerPerson = share.electricity_amount / occupantCount;
    const waterPerPerson = share.water_amount / occupantCount;

    return {
      share,
      adjustments,
      adjustmentTotal,
      finalAmount,
      electricityPerPerson,
      waterPerPerson
    };
  } catch (err) {
    console.error('Error getting room bill summary:', err);
    throw err;
  }
}

/**
 * Add adjustment to bill for a room
 * @param {string} billId
 * @param {string} roomId
 * @param {Object} data - { amount, description, notes? }
 * @returns {Object} Created adjustment
 */
export async function addAdjustment(billId, roomId, data) {
  try {
    return await Adjustment.create({
      bill_id: billId,
      room_id: roomId,
      amount: data.amount,
      description: data.description,
      notes: data.notes || null
    });
  } catch (err) {
    console.error('Error adding adjustment:', err);
    throw err;
  }
}

/**
 * Update adjustment
 * @param {string} adjustmentId
 * @param {Object} data - { amount?, description?, notes? }
 * @returns {Object} Updated adjustment
 */
export async function updateAdjustment(adjustmentId, data) {
  try {
    return await Adjustment.update(adjustmentId, data);
  } catch (err) {
    console.error('Error updating adjustment:', err);
    throw err;
  }
}

/**
 * Delete adjustment
 * @param {string} adjustmentId
 */
export async function deleteAdjustment(adjustmentId) {
  try {
    await Adjustment.delete(adjustmentId);
  } catch (err) {
    console.error('Error deleting adjustment:', err);
    throw err;
  }
}

export default {
  createBill,
  getBillWithDetails,
  getAllBills,
  getBillByPeriod,
  updateBillWithRecalculation,
  deleteBill,
  getRoomBillSummary,
  addAdjustment,
  updateAdjustment,
  deleteAdjustment
};
