import { v4 as uuidv4 } from 'uuid';
import { runQuery, getOne, getAll } from '../utils/database.js';

/**
 * BillShare Model
 * Represents calculated electricity and water share per room per bill
 * Validation per data-model.md: (bill_id, room_id) unique, all amounts calculated
 */
export class BillShare {
  /**
   * Create new bill share
   * @param {Object} data - { bill_id, room_id, electricity_kwh, electricity_price_per_kwh, electricity_amount, occupant_count, water_price_per_person, water_amount }
   */
  static async create(data) {
    const {
      bill_id, room_id, electricity_kwh, electricity_price_per_kwh, electricity_amount,
      occupant_count, water_price_per_person, water_amount
    } = data;

    // Validation per data-model.md
    if (!bill_id || !room_id) {
      throw new Error('Bill ID and Room ID are required');
    }
    if (electricity_kwh === undefined || electricity_kwh < 0) {
      throw new Error('Electricity kWh must be non-negative (>= 0)');
    }
    if (electricity_price_per_kwh === undefined || electricity_price_per_kwh < 0) {
      throw new Error('Electricity price per kWh must be non-negative');
    }
    if (electricity_amount === undefined || electricity_amount < 0) {
      throw new Error('Electricity amount must be non-negative');
    }
    if (!occupant_count || occupant_count < 1) {
      throw new Error('Occupant count must be at least 1');
    }
    if (water_price_per_person === undefined || water_price_per_person < 0) {
      throw new Error('Water price per person must be non-negative');
    }
    if (water_amount === undefined || water_amount < 0) {
      throw new Error('Water amount must be non-negative');
    }

    // Calculate subtotal: electricity + water
    const subtotal = electricity_amount + water_amount;

    const id = uuidv4();
    const now = new Date().toISOString();

    const sql = `
      INSERT INTO BillShare (id, bill_id, room_id, electricity_kwh, electricity_price_per_kwh, electricity_amount, occupant_count, water_price_per_person, water_amount, subtotal, calculated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    await runQuery(sql, [
      id, bill_id, room_id, electricity_kwh, electricity_price_per_kwh, electricity_amount,
      occupant_count, water_price_per_person, water_amount, subtotal, now
    ]);

    return {
      id, bill_id, room_id, electricity_kwh, electricity_price_per_kwh, electricity_amount,
      occupant_count, water_price_per_person, water_amount, subtotal, calculated_at: now
    };
  }

  /**
   * Get share by ID
   */
  static async getById(id) {
    const sql = 'SELECT * FROM BillShare WHERE id = ?';
    return getOne(sql, [id]);
  }

  /**
   * Get all shares for a bill
   */
  static async getByBillId(billId) {
    const sql = `
      SELECT * FROM BillShare
      WHERE bill_id = ?
      ORDER BY room_id ASC
    `;
    return getAll(sql, [billId]);
  }

  /**
   * Get shares for a specific room
   */
  static async getByRoomId(roomId, limit = 100, offset = 0) {
    const sql = `
      SELECT * FROM BillShare
      WHERE room_id = ?
      ORDER BY calculated_at DESC
      LIMIT ? OFFSET ?
    `;
    return getAll(sql, [roomId, limit, offset]);
  }

  /**
   * Get share for specific bill + room
   */
  static async getByBillAndRoom(billId, roomId) {
    const sql = `
      SELECT * FROM BillShare
      WHERE bill_id = ? AND room_id = ?
      LIMIT 1
    `;
    return getOne(sql, [billId, roomId]);
  }

  /**
   * Calculate final amount for room (subtotal + adjustments)
   */
  static async calculateFinalAmount(billId, roomId, adjustments = []) {
    const share = await BillShare.getByBillAndRoom(billId, roomId);
    if (!share) {
      return 0;
    }

    // Sum of adjustments for this room
    const adjustmentTotal = adjustments.reduce((sum, adj) => sum + (adj.amount || 0), 0);
    return share.subtotal + adjustmentTotal;
  }

  /**
   * Delete share
   */
  static async delete(id) {
    const sql = 'DELETE FROM BillShare WHERE id = ?';
    await runQuery(sql, [id]);
  }
}

export default BillShare;
