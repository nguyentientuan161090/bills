import { v4 as uuidv4 } from 'uuid';
import { runQuery, getOne, getAll } from '../utils/database.js';

/**
 * Room Model
 * Represents individual rooms in a boarding house
 * Validation per data-model.md: occupant_count 1-10, name 1-50 chars, (house_id, name) unique
 */
export class Room {
  /**
   * Create new room
   * @param {Object} data - { house_id, name, occupant_count?, notes?, is_active? }
   */
  static async create(data) {
    const { house_id, name, occupant_count = 1, notes, is_active = true } = data;

    // Validation per data-model.md
    if (!name || name.trim().length === 0 || name.length > 50) {
      throw new Error('Room name must be 1-50 characters');
    }
    if (occupant_count < 1 || occupant_count > 10) {
      throw new Error('Occupant count must be between 1 and 10');
    }
    if (!house_id) {
      throw new Error('House ID is required');
    }

    const id = uuidv4();
    const now = new Date().toISOString();

    const sql = `
      INSERT INTO Room (id, house_id, name, occupant_count, notes, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    await runQuery(sql, [id, house_id, name, occupant_count, notes || null, is_active ? 1 : 0, now, now]);
    return {
      id, house_id, name, occupant_count, notes, is_active, created_at: now, updated_at: now
    };
  }

  /**
   * Get room by ID
   */
  static async getById(id) {
    const sql = 'SELECT * FROM Room WHERE id = ?';
    const row = await getOne(sql, [id]);
    return row ? { ...row, is_active: Boolean(row.is_active) } : null;
  }

  /**
   * Get all rooms for a house
   */
  static async getByHouseId(houseId, activeOnly = false) {
    let sql = 'SELECT * FROM Room WHERE house_id = ?';
    const params = [houseId];

    if (activeOnly) {
      sql += ' AND is_active = 1';
    }

    sql += ' ORDER BY name ASC';
    const rows = await getAll(sql, params);
    return rows.map(row => ({ ...row, is_active: Boolean(row.is_active) }));
  }

  /**
   * Get all active rooms for a house
   */
  static async getActiveByHouseId(houseId) {
    return Room.getByHouseId(houseId, true);
  }

  /**
   * Update room
   */
  static async update(id, data) {
    const { name, occupant_count, notes, is_active } = data;

    if (name && (name.length === 0 || name.length > 50)) {
      throw new Error('Room name must be 1-50 characters');
    }
    if (occupant_count !== undefined && (occupant_count < 1 || occupant_count > 10)) {
      throw new Error('Occupant count must be between 1 and 10');
    }

    const updates = [];
    const params = [];

    if (name) {
      updates.push('name = ?');
      params.push(name);
    }
    if (occupant_count !== undefined) {
      updates.push('occupant_count = ?');
      params.push(occupant_count);
    }
    if (notes !== undefined) {
      updates.push('notes = ?');
      params.push(notes || null);
    }
    if (is_active !== undefined) {
      updates.push('is_active = ?');
      params.push(is_active ? 1 : 0);
    }

    if (updates.length === 0) {
      return Room.getById(id);
    }

    updates.push('updated_at = ?');
    params.push(new Date().toISOString());
    params.push(id);

    const sql = `UPDATE Room SET ${updates.join(', ')} WHERE id = ?`;
    await runQuery(sql, params);

    return Room.getById(id);
  }

  /**
   * Soft delete - mark as inactive
   */
  static async deactivate(id) {
    return Room.update(id, { is_active: false });
  }

  /**
   * Delete room (hard delete)
   */
  static async delete(id) {
    const sql = 'DELETE FROM Room WHERE id = ?';
    await runQuery(sql, [id]);
  }

  /**
   * Check if room name exists in house
   */
  static async existsByName(houseId, name) {
    const sql = 'SELECT id FROM Room WHERE house_id = ? AND name = ? LIMIT 1';
    const row = await getOne(sql, [houseId, name]);
    return !!row;
  }
}

export default Room;
