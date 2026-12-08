import { v4 as uuidv4 } from 'uuid';
import { runQuery, getOne, getAll } from '../utils/database.js';

/**
 * Adjustment Model
 * Represents manual add/deduct per room (repairs, cleaning surcharge, discounts, etc.)
 * Validation per data-model.md: amount cannot be 0, description mandatory, can be positive or negative
 */
export class Adjustment {
  /**
   * Create new adjustment
   * @param {Object} data - { bill_id, room_id, amount, description, notes? }
   */
  static async create(data) {
    const { bill_id, room_id, amount, description, notes } = data;

    // Validation per data-model.md
    if (!bill_id || !room_id) {
      throw new Error('Bill ID and Room ID are required');
    }
    if (amount === undefined || amount === null || amount === 0) {
      throw new Error('Amount cannot be zero');
    }
    if (!description || description.trim().length === 0 || description.length > 255) {
      throw new Error('Description is mandatory and must be 1-255 characters');
    }

    const id = uuidv4();
    const now = new Date().toISOString();

    const sql = `
      INSERT INTO Adjustment (id, bill_id, room_id, amount, description, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    await runQuery(sql, [id, bill_id, room_id, amount, description, notes || null, now, now]);
    return {
      id, bill_id, room_id, amount, description, notes, created_at: now, updated_at: now
    };
  }

  /**
   * Get adjustment by ID
   */
  static async getById(id) {
    const sql = 'SELECT * FROM Adjustment WHERE id = ?';
    return getOne(sql, [id]);
  }

  /**
   * Get all adjustments for a bill
   */
  static async getByBillId(billId) {
    const sql = `
      SELECT * FROM Adjustment
      WHERE bill_id = ?
      ORDER BY created_at DESC
    `;
    return getAll(sql, [billId]);
  }

  /**
   * Get adjustments for specific room in a bill
   */
  static async getByBillAndRoom(billId, roomId) {
    const sql = `
      SELECT * FROM Adjustment
      WHERE bill_id = ? AND room_id = ?
      ORDER BY created_at DESC
    `;
    return getAll(sql, [billId, roomId]);
  }

  /**
   * Get adjustments for a room across all bills
   */
  static async getByRoomId(roomId, limit = 100, offset = 0) {
    const sql = `
      SELECT * FROM Adjustment
      WHERE room_id = ?
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;
    return getAll(sql, [roomId, limit, offset]);
  }

  /**
   * Update adjustment
   */
  static async update(id, data) {
    const { amount, description, notes } = data;

    if (amount !== undefined && amount === 0) {
      throw new Error('Amount cannot be zero');
    }
    if (description !== undefined && (!description || description.trim().length === 0 || description.length > 255)) {
      throw new Error('Description must be 1-255 characters');
    }

    const updates = [];
    const params = [];

    if (amount !== undefined) {
      updates.push('amount = ?');
      params.push(amount);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      params.push(description);
    }
    if (notes !== undefined) {
      updates.push('notes = ?');
      params.push(notes || null);
    }

    if (updates.length === 0) {
      return Adjustment.getById(id);
    }

    updates.push('updated_at = ?');
    params.push(new Date().toISOString());
    params.push(id);

    const sql = `UPDATE Adjustment SET ${updates.join(', ')} WHERE id = ?`;
    await runQuery(sql, params);

    return Adjustment.getById(id);
  }

  /**
   * Delete adjustment
   */
  static async delete(id) {
    const sql = 'DELETE FROM Adjustment WHERE id = ?';
    await runQuery(sql, [id]);
  }

  /**
   * Calculate total adjustments for room in a bill
   */
  static async calculateTotal(billId, roomId) {
    const adjustments = await Adjustment.getByBillAndRoom(billId, roomId);
    return adjustments.reduce((sum, adj) => sum + adj.amount, 0);
  }
}

export default Adjustment;
