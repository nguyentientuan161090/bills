import { v4 as uuidv4 } from 'uuid';
import { runQuery, getOne, getAll } from '../utils/database.js';

/**
 * MeterReading Model
 * Represents electricity meter readings per room per billing period
 * Validation per data-model.md: reading_value > 0, reading_date not future, (room_id, billing_period) unique
 */
export class MeterReading {
  /**
   * Create new meter reading or update if already exists (upsert)
   * @param {Object} data - { house_id, room_id, billing_period, reading_value, reading_date, notes? }
   */
  static async createOrUpdate(data) {
    const { house_id, room_id, billing_period, reading_value, reading_date, notes } = data;

    // Validation per data-model.md
    if (!room_id || !house_id) {
      throw new Error('Room ID and House ID are required');
    }
    if (!billing_period || !/^\d{4}-\d{2}$/.test(billing_period)) {
      throw new Error('Billing period must be in YYYY-MM format');
    }
    if (!reading_value || reading_value <= 0) {
      throw new Error('Reading value must be positive (> 0)');
    }
    if (!reading_date) {
      throw new Error('Reading date is required');
    }

    // Check reading_date is not in future
    const readDate = new Date(reading_date);
    if (readDate > new Date()) {
      throw new Error('Reading date cannot be in the future');
    }

    const id = uuidv4();
    const now = new Date().toISOString();

    // Try to insert, if unique constraint fails, update instead
    const sql = `
      INSERT INTO MeterReading (id, house_id, room_id, billing_period, reading_value, reading_date, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(room_id, billing_period) DO UPDATE SET
        reading_value = excluded.reading_value,
        reading_date = excluded.reading_date,
        notes = excluded.notes,
        updated_at = ?
    `;

    await runQuery(sql, [id, house_id, room_id, billing_period, reading_value, reading_date, notes || null, now, now, now]);

    // Return the reading (either newly created or updated)
    return MeterReading.getByRoomAndPeriod(room_id, billing_period);
  }

  /**
   * Create new meter reading (alias for createOrUpdate)
   * @param {Object} data - { house_id, room_id, billing_period, reading_value, reading_date, notes? }
   */
  static async create(data) {
    return MeterReading.createOrUpdate(data);
  }

  /**
   * Get reading by ID
   */
  static async getById(id) {
    const sql = 'SELECT * FROM MeterReading WHERE id = ?';
    return getOne(sql, [id]);
  }

  /**
   * Get readings for a room
   */
  static async getByRoomId(roomId, limit = 100, offset = 0) {
    const sql = `
      SELECT * FROM MeterReading
      WHERE room_id = ?
      ORDER BY billing_period DESC
      LIMIT ? OFFSET ?
    `;
    return getAll(sql, [roomId, limit, offset]);
  }

  /**
   * Get readings for a billing period
   */
  static async getByBillingPeriod(billingPeriod, houseId, limit = 100, offset = 0) {
    const sql = `
      SELECT * FROM MeterReading
      WHERE billing_period = ? AND house_id = ?
      ORDER BY room_id ASC
      LIMIT ? OFFSET ?
    `;
    return getAll(sql, [billingPeriod, houseId, limit, offset]);
  }

  /**
   * Get latest reading for a room
   */
  static async getLatestByRoomId(roomId) {
    const sql = `
      SELECT * FROM MeterReading
      WHERE room_id = ?
      ORDER BY billing_period DESC
      LIMIT 1
    `;
    return getOne(sql, [roomId]);
  }

  /**
   * Get reading for specific room + billing period
   */
  static async getByRoomAndPeriod(roomId, billingPeriod) {
    const sql = `
      SELECT * FROM MeterReading
      WHERE room_id = ? AND billing_period = ?
      LIMIT 1
    `;
    return getOne(sql, [roomId, billingPeriod]);
  }

  /**
   * Update meter reading
   */
  static async update(id, data) {
    const { reading_value, reading_date, notes } = data;

    if (reading_value !== undefined) {
      if (reading_value <= 0) {
        throw new Error('Reading value must be positive (> 0)');
      }
    }

    if (reading_date !== undefined) {
      const readDate = new Date(reading_date);
      if (readDate > new Date()) {
        throw new Error('Reading date cannot be in the future');
      }
    }

    const updates = [];
    const params = [];

    if (reading_value !== undefined) {
      updates.push('reading_value = ?');
      params.push(reading_value);
    }
    if (reading_date !== undefined) {
      updates.push('reading_date = ?');
      params.push(reading_date);
    }
    if (notes !== undefined) {
      updates.push('notes = ?');
      params.push(notes || null);
    }

    if (updates.length === 0) {
      return MeterReading.getById(id);
    }

    updates.push('updated_at = ?');
    params.push(new Date().toISOString());
    params.push(id);

    const sql = `UPDATE MeterReading SET ${updates.join(', ')} WHERE id = ?`;
    await runQuery(sql, params);

    return MeterReading.getById(id);
  }

  /**
   * Delete reading
   */
  static async delete(id) {
    const sql = 'DELETE FROM MeterReading WHERE id = ?';
    await runQuery(sql, [id]);
  }

  /**
   * Calculate consumption between two readings
   */
  static async calculateConsumption(roomId, currentBillingPeriod) {
    const currentReading = await MeterReading.getByRoomAndPeriod(roomId, currentBillingPeriod);
    if (!currentReading) {
      return 0;
    }

    // Get previous month reading
    const [year, month] = currentBillingPeriod.split('-');
    const prevMonth = parseInt(month) === 1 ? `${parseInt(year) - 1}-12` : `${year}-${String(parseInt(month) - 1).padStart(2, '0')}`;

    const prevReading = await MeterReading.getByRoomAndPeriod(roomId, prevMonth);
    if (!prevReading) {
      return currentReading.reading_value; // First month, return full reading
    }

    return Math.max(0, currentReading.reading_value - prevReading.reading_value);
  }
}

export default MeterReading;
