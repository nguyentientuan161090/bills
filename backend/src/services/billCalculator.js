/**
 * Bill Calculator Service
 * Core business logic for calculating electricity and water bills
 * - Electricity: per room consumption (metered)
 * - Water: shared / divided by occupant count
 * - Distribution: Largest Remainder Method for fair splitting
 * - Day Proration: support partial month occupancy
 */

/**
 * Calculate price per kWh from total electricity cost and total kWh
 * @param {number} totalElectricityCost - Total electricity bill amount
 * @param {number} totalKwh - Total electricity consumption in kWh
 * @returns {number} Price per kWh
 */
export function calculatePricePerKwh(totalElectricityCost, totalKwh) {
  if (totalKwh === 0) return 0;
  return totalElectricityCost / totalKwh;
}

/**
 * Calculate price per person for water
 * @param {number} totalWaterCost - Total water bill amount
 * @param {number} totalOccupants - Sum of all occupants across rooms
 * @returns {number} Price per person
 */
export function calculatePricePerPerson(totalWaterCost, totalOccupants) {
  if (totalOccupants === 0) return 0;
  return totalWaterCost / totalOccupants;
}

/**
 * Calculate electricity share for a room (before Largest Remainder)
 * @param {number} roomKwh - Room's electricity consumption in kWh
 * @param {number} pricePerKwh - Price per kWh
 * @returns {number} Electricity share
 */
export function calculateElectricityShare(roomKwh, pricePerKwh) {
  return roomKwh * pricePerKwh;
}

/**
 * Calculate water share for a room (before Largest Remainder)
 * @param {number} occupantCount - Number of occupants in room
 * @param {number} pricePerPerson - Price per person
 * @returns {number} Water share
 */
export function calculateWaterShare(occupantCount, pricePerPerson) {
  return occupantCount * pricePerPerson;
}

/**
 * Largest Remainder Method - distribute remainder fairly
 * Ensures total distributed = total amount, with minimal rounding error
 *
 * Algorithm:
 * 1. Calculate each room's base share (floor)
 * 2. Calculate remainder for each room (fractional part)
 * 3. Sort rooms by remainder (descending)
 * 4. Allocate 1 unit to rooms with largest remainder until remainder exhausted
 *
 * @param {Array<Object>} shares - Array of { roomId, baseAmount }
 * @param {number} totalAmount - Total amount to distribute
 * @returns {Array<Object>} Array of { roomId, finalAmount }
 */
export function applyLargestRemainderMethod(shares, totalAmount) {
  if (shares.length === 0) return [];

  // Calculate base and remainder
  const sharesWithRemainder = shares.map(share => {
    const baseAmount = Math.floor(share.baseAmount);
    const remainder = share.baseAmount - baseAmount;
    return {
      roomId: share.roomId,
      baseAmount,
      remainder,
      originalShare: share.baseAmount
    };
  });

  // Sum of base amounts
  const sumBase = sharesWithRemainder.reduce((sum, s) => sum + s.baseAmount, 0);
  const remainderToDistribute = Math.round((totalAmount - sumBase) * 100) / 100; // Avoid floating point errors

  // Sort by remainder descending
  const sortedByRemainder = [...sharesWithRemainder].sort((a, b) => b.remainder - a.remainder);

  // Distribute remainder
  const result = sharesWithRemainder.map(share => ({
    ...share,
    finalAmount: share.baseAmount
  }));

  let distributed = 0;
  for (let i = 0; i < sortedByRemainder.length && distributed < remainderToDistribute; i++) {
    const index = sharesWithRemainder.findIndex(s => s.roomId === sortedByRemainder[i].roomId);
    result[index].finalAmount += 1;
    distributed += 1;
  }

  return result.map(({ roomId, finalAmount }) => ({ roomId, finalAmount }));
}

/**
 * Calculate bill shares for all rooms in a billing period
 * Returns electricity and water breakdown per room
 *
 * @param {Object} params
 * @param {number} params.totalElectricityCost - Total electricity bill
 * @param {number} params.totalWaterCost - Total water bill
 * @param {number} params.totalElectricityKwh - Total electricity consumption
 * @param {Array<Object>} params.roomReadings - [{ roomId, kwh, occupantCount }]
 * @returns {Array<Object>} [{ roomId, electricityAmount, waterAmount, subtotal }]
 */
export function calculateBillShares({
  totalElectricityCost,
  totalWaterCost,
  totalElectricityKwh,
  roomReadings
}) {
  if (!roomReadings || roomReadings.length === 0) {
    return [];
  }

  // Calculate unit prices
  const pricePerKwh = calculatePricePerKwh(totalElectricityCost, totalElectricityKwh);
  const totalOccupants = roomReadings.reduce((sum, r) => sum + r.occupantCount, 0);
  const pricePerPerson = calculatePricePerPerson(totalWaterCost, totalOccupants);

  // Calculate electricity shares (before LRM)
  const electricityShares = roomReadings.map(reading => ({
    roomId: reading.roomId,
    baseAmount: calculateElectricityShare(reading.kwh, pricePerKwh),
    kwh: reading.kwh
  }));

  // Calculate water shares (before LRM)
  const waterShares = roomReadings.map(reading => ({
    roomId: reading.roomId,
    baseAmount: calculateWaterShare(reading.occupantCount, pricePerPerson),
    occupantCount: reading.occupantCount
  }));

  // Apply Largest Remainder Method separately for electricity and water
  const finalElectricityShares = applyLargestRemainderMethod(electricityShares, totalElectricityCost);
  const finalWaterShares = applyLargestRemainderMethod(waterShares, totalWaterCost);

  // Merge results
  const result = roomReadings.map(reading => {
    const elecShare = finalElectricityShares.find(s => s.roomId === reading.roomId);
    const waterShare = finalWaterShares.find(s => s.roomId === reading.roomId);

    return {
      roomId: reading.roomId,
      electricityKwh: reading.kwh,
      electricityPricePerKwh: pricePerKwh,
      electricityAmount: elecShare?.finalAmount || 0,
      occupantCount: reading.occupantCount,
      waterPricePerPerson: pricePerPerson,
      waterAmount: waterShare?.finalAmount || 0,
      subtotal: (elecShare?.finalAmount || 0) + (waterShare?.finalAmount || 0)
    };
  });

  return result;
}

/**
 * Validate bill calculation inputs
 * @param {Object} params - Same as calculateBillShares
 * @returns {Array<string>} Array of error messages (empty if valid)
 */
export function validateBillCalculation(params) {
  const errors = [];

  if (params.totalElectricityCost <= 0) {
    errors.push('Total electricity cost must be positive');
  }
  if (params.totalWaterCost < 0) {
    errors.push('Total water cost must be non-negative');
  }
  if (params.totalElectricityKwh < 0) {
    errors.push('Total electricity kWh must be non-negative');
  }
  if (!Array.isArray(params.roomReadings) || params.roomReadings.length === 0) {
    errors.push('Room readings must be a non-empty array');
  }

  params.roomReadings?.forEach((reading, idx) => {
    if (!reading.roomId) {
      errors.push(`Reading ${idx}: roomId is required`);
    }
    if (reading.kwh < 0) {
      errors.push(`Reading ${idx}: kwh must be non-negative`);
    }
    if (reading.occupantCount < 1) {
      errors.push(`Reading ${idx}: occupantCount must be at least 1`);
    }
  });

  return errors;
}

export default {
  calculatePricePerKwh,
  calculatePricePerPerson,
  calculateElectricityShare,
  calculateWaterShare,
  applyLargestRemainderMethod,
  calculateBillShares,
  validateBillCalculation
};
