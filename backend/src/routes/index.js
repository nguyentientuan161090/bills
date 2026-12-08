/**
 * API Routes Index
 * Central routing setup for all API endpoints
 */
import express from 'express';
import roomRoutes from './rooms.js';
import meterRoutes from './meters.js';
import billRoutes from './bills.js';

const router = express.Router();

// Mount routes
router.use('/rooms', roomRoutes);
router.use('/meters', meterRoutes);
router.use('/bills', billRoutes);

/**
 * API version info
 */
router.get('/info', (req, res) => {
  res.json({
    name: 'Electricity & Water Bill Calculator API',
    version: '1.0.0',
    endpoints: {
      rooms: '/api/rooms',
      meters: '/api/meters',
      bills: '/api/bills',
      adjustments: '/api/adjustments'
    }
  });
});

export default router;
