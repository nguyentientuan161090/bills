import { v4 as uuidv4 } from 'uuid';
import { runQuery, getOne, getAll } from '../utils/database.js';

/**
 * Bill Model
 * Represents monthly utility bill for entire house (electricity_total + water_total)
 * Validation per data-model.md: electricity_total > 0, water_total >= 0, (house_id, billing_period) unique
 */
export class Bill {
  /**
   * Create new bill or update if already exists (upsert)
   * @param {Object} data - { house_id, billing_period, electricity_total, water_total, electricity_total_kwh, total_occupants, notes? }
   */
  static async createOrUpdate(data) {
    const { house_id, billing_period, electricity_total, water_total, electricity_total_kwh, total_occupants, notes } = data;

    // Validation per data-model.md
    if (!house_id || !billing_period) {
      throw new Error('House ID and billing period are required');
    }
    if (!/^\d{4}-\d{2}$/.test(billing_period)) {
      throw new Error('Billing period must be in YYYY-MM format');
    }
    if (!electricity_total || electricity_total <= 0) {
      throw new Error('Electricity total must be positive (> 0)');
    }
    if (water_total === undefined || water_total < 0) {
      throw new Error('Water total must be non-negative (>= 0)');
    }
    if (electricity_total_kwh === undefined || electricity_total_kwh < 0) {
      throw new Error('Electricity total kWh must be non-negative');
    }
    if (!total_occupants || total_occupants < 1) {
      throw new Error('Total occupants must be at least 1');
    }

    const id = uuidv4();
    const now = new Date().toISOString();

    // Insert or update if exists
    const sql = `
      INSERT INTO Bill (id, house_id, billing_period, electricity_total, water_total, electricity_total_kwh, total_occupants, created_at, updated_at, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(house_id, billing_period) DO UPDATE SET
        electricity_total = excluded.electricity_total,
        water_total = excluded.water_total,
        electricity_total_kwh = excluded.electricity_total_kwh,
        total_occupants = excluded.total_occupants,
        notes = excluded.notes,
        updated_at = ?
    `;

    await runQuery(sql, [
      id, house_id, billing_period, electricity_total, water_total,
      electricity_total_kwh, total_occupants, now, now, notes || null, now
    ]);

    // Return the bill (either newly created or updated)
    return Bill.getByHouseAndPeriod(house_id, billing_period);
  }

  /**
   * Create new bill (alias for createOrUpdate)
   * @param {Object} data - { house_id, billing_period, electricity_total, water_total, electricity_total_kwh, total_occupants, notes? }
   */
  static async create(data) {
    return Bill.createOrUpdate(data);
  }

  /**
   * Get bill by ID
   */
  static async getById(id) {
    const sql = 'SELECT * FROM Bill WHERE id = ?';
    return getOne(sql, [id]);
  }

  /**
   * Get bills for a house
   */
  static async getByHouseId(houseId, limit = 100, offset = 0) {
    const sql = `
      SELECT * FROM Bill
      WHERE house_id = ?
      ORDER BY billing_period DESC
      LIMIT ? OFFSET ?
    `;
    return getAll(sql, [houseId, limit, offset]);
  }

  /**
   * Get bill for specific house + billing period
   */
  static async getByHouseAndPeriod(houseId, billingPeriod) {
    const sql = `
      SELECT * FROM Bill
      WHERE house_id = ? AND billing_period = ?
      LIMIT 1
    `;
    return getOne(sql, [houseId, billingPeriod]);
  }

  /**
   * Update bill
   */
  static async update(id, data) {
    const { electricity_total, water_total, notes } = data;

    if (electricity_total !== undefined && electricity_total <= 0) {
      throw new Error('Electricity total must be positive (> 0)');
    }
    if (water_total !== undefined && water_total < 0) {
      throw new Error('Water total must be non-negative (>= 0)');
    }

    const updates = [];
    const params = [];

    if (electricity_total !== undefined) {
      updates.push('electricity_total = ?');
      params.push(electricity_total);
    }
    if (water_total !== undefined) {
      updates.push('water_total = ?');
      params.push(water_total);
    }
    if (notes !== undefined) {
      updates.push('notes = ?');
      params.push(notes || null);
    }

    if (updates.length === 0) {
      return Bill.getById(id);
    }

    updates.push('updated_at = ?');
    params.push(new Date().toISOString());
    params.push(id);

    const sql = `UPDATE Bill SET ${updates.join(', ')} WHERE id = ?`;
    await runQuery(sql, params);

    return Bill.getById(id);
  }

  /**
   * Delete bill (cascade deletes BillShares and Adjustments)
   */
  static async delete(id) {
    const sql = 'DELETE FROM Bill WHERE id = ?';
    await runQuery(sql, [id]);
  }
}

export default Bill;
