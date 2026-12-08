/**
 * Meters API Routes
 * POST   /api/meters                    - Create meter reading
 * GET    /api/meters                    - Get readings for period
 * GET    /api/meters/room/:roomId       - Get readings for room
 * GET    /api/meters/:id                - Get reading by ID
 * PUT    /api/meters/:id                - Update reading
 * DELETE /api/meters/:id                - Delete reading
 */

import express from 'express';
import {
  createOrUpdateMeterReading,
  createMeterReading,
  getMeterReading,
  getReadingsByRoom,
  getReadingsByPeriod,
  updateMeterReading,
  deleteMeterReading,
  calculateConsumption
} from '../services/meterService.js';

const router = express.Router();

/**
 * Create meter reading (or update if already exists)
 * POST /api/meters
 * Body: { room_id, billing_period, reading_value, reading_date, notes? }
 */
router.post('/', async (req, res, next) => {
  try {
    const { room_id, billing_period, reading_value, reading_date, notes } = req.body;

    if (!room_id || !billing_period || reading_value === undefined || !reading_date) {
      return res.status(400).json({ error: 'Missing required fields: room_id, billing_period, reading_value, reading_date' });
    }

    if (!/^\d{4}-\d{2}$/.test(billing_period)) {
      return res.status(400).json({ error: 'Billing period must be in YYYY-MM format' });
    }

    if (reading_value <= 0) {
      return res.status(400).json({ error: 'Reading value must be positive' });
    }

    const reading = await createOrUpdateMeterReading({
      room_id,
      billing_period,
      reading_value,
      reading_date,
      notes
    });

    res.status(201).json(reading);
  } catch (err) {
    next(err);
  }
});

/**
 * Get readings for a billing period
 * GET /api/meters?billing_period=2024-01&limit=100&offset=0
 */
router.get('/', async (req, res, next) => {
  try {
    const { billing_period, limit = 100, offset = 0 } = req.query;

    if (!billing_period) {
      return res.status(400).json({ error: 'Billing period is required' });
    }

    if (!/^\d{4}-\d{2}$/.test(billing_period)) {
      return res.status(400).json({ error: 'Billing period must be in YYYY-MM format' });
    }

    const readings = await getReadingsByPeriod(billing_period, parseInt(limit), parseInt(offset));
    res.json(readings);
  } catch (err) {
    next(err);
  }
});

/**
 * Get readings for a specific room
 * GET /api/meters/room/:roomId?limit=100&offset=0
 */
router.get('/room/:roomId', async (req, res, next) => {
  try {
    const { limit = 100, offset = 0 } = req.query;
    const readings = await getReadingsByRoom(req.params.roomId, parseInt(limit), parseInt(offset));
    res.json(readings);
  } catch (err) {
    next(err);
  }
});

/**
 * Get reading by ID
 * GET /api/meters/:id
 */
router.get('/:id', async (req, res, next) => {
  try {
    const reading = await getMeterReading(req.params.id);
    if (!reading) {
      return res.status(404).json({ error: 'Meter reading not found' });
    }
    res.json(reading);
  } catch (err) {
    next(err);
  }
});

/**
 * Update meter reading
 * PUT /api/meters/:id
 * Body: { reading_value?, reading_date?, notes? }
 */
router.put('/:id', async (req, res, next) => {
  try {
    const { reading_value, reading_date, notes } = req.body;

    if (reading_value !== undefined && reading_value <= 0) {
      return res.status(400).json({ error: 'Reading value must be positive' });
    }

    const reading = await updateMeterReading(req.params.id, {
      reading_value,
      reading_date,
      notes
    });

    res.json(reading);
  } catch (err) {
    next(err);
  }
});

/**
 * Delete meter reading
 * DELETE /api/meters/:id
 */
router.delete('/:id', async (req, res, next) => {
  try {
    await deleteMeterReading(req.params.id);
    res.json({ message: 'Meter reading deleted successfully' });
  } catch (err) {
    next(err);
  }
});

/**
 * Calculate consumption for room in billing period
 * GET /api/meters/consumption/:roomId?billing_period=2024-01
 */
router.get('/consumption/:roomId', async (req, res, next) => {
  try {
    const { billing_period } = req.query;

    if (!billing_period || !/^\d{4}-\d{2}$/.test(billing_period)) {
      return res.status(400).json({ error: 'Billing period is required (YYYY-MM format)' });
    }

    const consumption = await calculateConsumption(req.params.roomId, billing_period);
    res.json({ roomId: req.params.roomId, billingPeriod: billing_period, consumption });
  } catch (err) {
    next(err);
  }
});

export default router;
