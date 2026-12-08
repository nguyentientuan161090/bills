/**
 * Meter Service
 * Business logic for electricity meter readings
 */

import MeterReading from '../models/MeterReading.js';
import { getOrCreateDefaultHouse } from './roomService.js';

/**
 * Create or update meter reading (upsert)
 * If reading already exists for room + period, update it
 * @param {Object} data - { room_id, billing_period, reading_value, reading_date, notes? }
 * @returns {Object} Created or updated meter reading
 */
export async function createOrUpdateMeterReading(data) {
  try {
    const house = await getOrCreateDefaultHouse();

    // Check if reading already exists
    const existing = await MeterReading.getByRoomAndPeriod(data.room_id, data.billing_period);

    if (existing) {
      // Update existing reading
      return await MeterReading.update(existing.id, {
        reading_value: data.reading_value,
        reading_date: data.reading_date,
        notes: data.notes
      });
    } else {
      // Create new reading
      const readingData = {
        ...data,
        house_id: house.id
      };
      return await MeterReading.create(readingData);
    }
  } catch (err) {
    console.error('Error creating/updating meter reading:', err);
    throw err;
  }
}

/**
 * Create meter reading (alias for createOrUpdateMeterReading - allows upsert)
 * @param {Object} data - { room_id, billing_period, reading_value, reading_date, notes? }
 * @returns {Object} Created or updated meter reading
 */
export async function createMeterReading(data) {
  return createOrUpdateMeterReading(data);
}

/**
 * Get meter reading by ID
 * @param {string} readingId
 * @returns {Object} Meter reading or null
 */
export async function getMeterReading(readingId) {
  try {
    return await MeterReading.getById(readingId);
  } catch (err) {
    console.error('Error getting meter reading:', err);
    throw err;
  }
}

/**
 * Get all readings for a room
 * @param {string} roomId
 * @param {number} limit - Default 100
 * @param {number} offset - Default 0
 * @returns {Array<Object>} Meter readings
 */
export async function getReadingsByRoom(roomId, limit = 100, offset = 0) {
  try {
    return await MeterReading.getByRoomId(roomId, limit, offset);
  } catch (err) {
    console.error('Error getting readings by room:', err);
    throw err;
  }
}

/**
 * Get all readings for a billing period
 * @param {string} billingPeriod - YYYY-MM format
 * @param {number} limit - Default 100
 * @param {number} offset - Default 0
 * @returns {Array<Object>} Meter readings
 */
export async function getReadingsByPeriod(billingPeriod, limit = 100, offset = 0) {
  try {
    const house = await getOrCreateDefaultHouse();
    return await MeterReading.getByBillingPeriod(billingPeriod, house.id, limit, offset);
  } catch (err) {
    console.error('Error getting readings by period:', err);
    throw err;
  }
}

/**
 * Get latest reading for a room
 * @param {string} roomId
 * @returns {Object} Latest meter reading or null
 */
export async function getLatestReading(roomId) {
  try {
    return await MeterReading.getLatestByRoomId(roomId);
  } catch (err) {
    console.error('Error getting latest reading:', err);
    throw err;
  }
}

/**
 * Get reading for specific room + billing period
 * @param {string} roomId
 * @param {string} billingPeriod - YYYY-MM format
 * @returns {Object} Meter reading or null
 */
export async function getReadingByRoomAndPeriod(roomId, billingPeriod) {
  try {
    return await MeterReading.getByRoomAndPeriod(roomId, billingPeriod);
  } catch (err) {
    console.error('Error getting reading by room and period:', err);
    throw err;
  }
}

/**
 * Update meter reading
 * @param {string} readingId
 * @param {Object} data - { reading_value?, reading_date?, notes? }
 * @returns {Object} Updated meter reading
 */
export async function updateMeterReading(readingId, data) {
  try {
    return await MeterReading.update(readingId, data);
  } catch (err) {
    console.error('Error updating meter reading:', err);
    throw err;
  }
}

/**
 * Delete meter reading
 * @param {string} readingId
 */
export async function deleteMeterReading(readingId) {
  try {
    await MeterReading.delete(readingId);
  } catch (err) {
    console.error('Error deleting meter reading:', err);
    throw err;
  }
}

/**
 * Calculate consumption for room in billing period
 * @param {string} roomId
 * @param {string} billingPeriod - YYYY-MM format
 * @returns {number} Consumption in kWh
 */
export async function calculateConsumption(roomId, billingPeriod) {
  try {
    return await MeterReading.calculateConsumption(roomId, billingPeriod);
  } catch (err) {
    console.error('Error calculating consumption:', err);
    throw err;
  }
}

export default {
  createOrUpdateMeterReading,
  createMeterReading,
  getMeterReading,
  getReadingsByRoom,
  getReadingsByPeriod,
  getLatestReading,
  getReadingByRoomAndPeriod,
  updateMeterReading,
  deleteMeterReading,
  calculateConsumption
};
