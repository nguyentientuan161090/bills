import { v4 as uuidv4 } from 'uuid';
import { runQuery, getOne, getAll } from '../utils/database.js';

/**
 * House Model
 * Represents a boarding house (single record per instance)
 */
export class House {
  /**
   * Create new house
   * @param {Object} data - { name, admin_name, admin_email? }
   */
  static async create(data) {
    const { name, admin_name, admin_email } = data;

    // Validation
    if (!name || name.trim().length === 0 || name.length > 255) {
      throw new Error('House name must be 1-255 characters');
    }
    if (!admin_name || admin_name.trim().length === 0 || admin_name.length > 255) {
      throw new Error('Admin name must be 1-255 characters');
    }

    const id = uuidv4();
    const now = new Date().toISOString();

    const sql = `
      INSERT INTO House (id, name, admin_name, admin_email, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    await runQuery(sql, [id, name, admin_name, admin_email || null, now, now]);
    return { id, name, admin_name, admin_email, created_at: now, updated_at: now };
  }

  /**
   * Get house by ID
   */
  static async getById(id) {
    const sql = 'SELECT * FROM House WHERE id = ?';
    return getOne(sql, [id]);
  }

  /**
   * Get all houses (usually just one, but support multiple for scalability)
   */
  static async getAll() {
    const sql = 'SELECT * FROM House ORDER BY created_at DESC';
    return getAll(sql);
  }

  /**
   * Update house details
   */
  static async update(id, data) {
    const { name, admin_name, admin_email } = data;

    if (name && (name.length === 0 || name.length > 255)) {
      throw new Error('House name must be 1-255 characters');
    }
    if (admin_name && (admin_name.length === 0 || admin_name.length > 255)) {
      throw new Error('Admin name must be 1-255 characters');
    }

    const updates = [];
    const params = [];

    if (name) {
      updates.push('name = ?');
      params.push(name);
    }
    if (admin_name) {
      updates.push('admin_name = ?');
      params.push(admin_name);
    }
    if (admin_email !== undefined) {
      updates.push('admin_email = ?');
      params.push(admin_email);
    }

    if (updates.length === 0) {
      return House.getById(id);
    }

    updates.push('updated_at = ?');
    params.push(new Date().toISOString());
    params.push(id);

    const sql = `UPDATE House SET ${updates.join(', ')} WHERE id = ?`;
    await runQuery(sql, params);

    return House.getById(id);
  }

  /**
   * Delete house (cascade deletes all related data)
   */
  static async delete(id) {
    const sql = 'DELETE FROM House WHERE id = ?';
    await runQuery(sql, [id]);
  }
}

export default House;
