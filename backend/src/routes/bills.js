/**
 * Bills API Routes
 * POST   /api/bills                           - Create bill (auto-calculate shares)
 * GET    /api/bills                           - List all bills
 * GET    /api/bills/:id                       - Get bill with shares and adjustments
 * GET    /api/bills/period/:billingPeriod     - Get bill by period
 * PUT    /api/bills/:id                       - Update bill
 * DELETE /api/bills/:id                       - Delete bill
 * GET    /api/bills/:id/room/:roomId          - Get room bill summary
 * POST   /api/bills/:id/adjustments           - Add adjustment
 * PUT    /api/bills/:billId/adjustments/:adjId - Update adjustment
 * DELETE /api/bills/:billId/adjustments/:adjId - Delete adjustment
 */

import express from 'express';
import {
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
} from '../services/billService.js';

const router = express.Router();

/**
 * Create bill with automatic calculation
 * POST /api/bills
 * Body: { billing_period, electricity_total, water_total, electricity_total_kwh?, notes? }
 */
router.post('/', async (req, res, next) => {
  try {
    const { billing_period, electricity_total, water_total, electricity_total_kwh, notes } = req.body;

    if (!billing_period || electricity_total === undefined || water_total === undefined) {
      return res.status(400).json({ error: 'Missing required fields: billing_period, electricity_total, water_total' });
    }

    if (!/^\d{4}-\d{2}$/.test(billing_period)) {
      return res.status(400).json({ error: 'Billing period must be in YYYY-MM format' });
    }

    if (electricity_total <= 0) {
      return res.status(400).json({ error: 'Electricity total must be positive' });
    }

    if (water_total < 0) {
      return res.status(400).json({ error: 'Water total must be non-negative' });
    }

    const result = await createBill({
      billing_period,
      electricity_total,
      water_total,
      electricity_total_kwh,
      notes
    });

    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * List all bills
 * GET /api/bills?limit=100&offset=0
 */
router.get('/', async (req, res, next) => {
  try {
    const { limit = 100, offset = 0 } = req.query;
    const bills = await getAllBills(parseInt(limit), parseInt(offset));
    res.json(bills);
  } catch (err) {
    next(err);
  }
});

/**
 * Get bill by period
 * GET /api/bills/period/:billingPeriod
 */
router.get('/period/:billingPeriod', async (req, res, next) => {
  try {
    const { billingPeriod } = req.params;

    if (!/^\d{4}-\d{2}$/.test(billingPeriod)) {
      return res.status(400).json({ error: 'Billing period must be in YYYY-MM format' });
    }

    const bill = await getBillByPeriod(billingPeriod);
    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    res.json(bill);
  } catch (err) {
    next(err);
  }
});

/**
 * Get bill by ID with shares and adjustments
 * GET /api/bills/:id
 */
router.get('/:id', async (req, res, next) => {
  try {
    const billDetails = await getBillWithDetails(req.params.id);
    if (!billDetails) {
      return res.status(404).json({ error: 'Bill not found' });
    }
    res.json(billDetails);
  } catch (err) {
    next(err);
  }
});

/**
 * Update bill and recalculate shares if totals changed
 * PUT /api/bills/:id
 * Body: { electricity_total?, water_total?, notes? }
 */
router.put('/:id', async (req, res, next) => {
  try {
    const { electricity_total, water_total, notes } = req.body;

    if (electricity_total !== undefined && electricity_total <= 0) {
      return res.status(400).json({ error: 'Electricity total must be positive' });
    }

    if (water_total !== undefined && water_total < 0) {
      return res.status(400).json({ error: 'Water total must be non-negative' });
    }

    const result = await updateBillWithRecalculation(req.params.id, {
      electricity_total,
      water_total,
      notes
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * Delete bill
 * DELETE /api/bills/:id
 */
router.delete('/:id', async (req, res, next) => {
  try {
    await deleteBill(req.params.id);
    res.json({ message: 'Bill deleted successfully' });
  } catch (err) {
    next(err);
  }
});

/**
 * Get room bill summary (share + adjustments + final amount)
 * GET /api/bills/:id/room/:roomId
 */
router.get('/:id/room/:roomId', async (req, res, next) => {
  try {
    const summary = await getRoomBillSummary(req.params.id, req.params.roomId);
    if (!summary) {
      return res.status(404).json({ error: 'Room bill summary not found' });
    }
    res.json(summary);
  } catch (err) {
    next(err);
  }
});

/**
 * Add adjustment to bill for a room
 * POST /api/bills/:id/adjustments
 * Body: { room_id, amount, description, notes? }
 */
router.post('/:id/adjustments', async (req, res, next) => {
  try {
    const { room_id, amount, description, notes } = req.body;

    if (!room_id || amount === undefined || !description) {
      return res.status(400).json({ error: 'Missing required fields: room_id, amount, description' });
    }

    if (amount === 0) {
      return res.status(400).json({ error: 'Amount cannot be zero' });
    }

    const adjustment = await addAdjustment(req.params.id, room_id, {
      amount,
      description,
      notes
    });

    res.status(201).json(adjustment);
  } catch (err) {
    next(err);
  }
});

/**
 * Update adjustment
 * PUT /api/bills/:billId/adjustments/:adjId
 * Body: { amount?, description?, notes? }
 */
router.put('/:billId/adjustments/:adjId', async (req, res, next) => {
  try {
    const { amount, description, notes } = req.body;

    if (amount !== undefined && amount === 0) {
      return res.status(400).json({ error: 'Amount cannot be zero' });
    }

    const adjustment = await updateAdjustment(req.params.adjId, {
      amount,
      description,
      notes
    });

    res.json(adjustment);
  } catch (err) {
    next(err);
  }
});

/**
 * Delete adjustment
 * DELETE /api/bills/:billId/adjustments/:adjId
 */
router.delete('/:billId/adjustments/:adjId', async (req, res, next) => {
  try {
    await deleteAdjustment(req.params.adjId);
    res.json({ message: 'Adjustment deleted successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
