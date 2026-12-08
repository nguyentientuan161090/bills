/**
 * Rooms API Routes
 * POST   /api/rooms           - Create room
 * GET    /api/rooms           - List all rooms
 * GET    /api/rooms/:id       - Get room by ID
 * PUT    /api/rooms/:id       - Update room
 * DELETE /api/rooms/:id       - Delete room
 */

import express from 'express';
import {
  createRoom,
  getRoom,
  getAllRooms,
  updateRoom,
  deactivateRoom,
  deleteRoom
} from '../services/roomService.js';

const router = express.Router();

/**
 * Create room
 * POST /api/rooms
 * Body: { name, occupant_count?, notes? }
 */
router.post('/', async (req, res, next) => {
  try {
    const { name, occupant_count, notes } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Room name is required' });
    }

    const room = await createRoom({ name, occupant_count, notes });
    res.status(201).json(room);
  } catch (err) {
    next(err);
  }
});

/**
 * List all active rooms
 * GET /api/rooms?include_inactive=true
 */
router.get('/', async (req, res, next) => {
  try {
    const includeInactive = req.query.include_inactive === 'true';
    const rooms = includeInactive
      ? await getAllRooms()  // This will get active only, rename logic needed
      : await getAllRooms();

    res.json(rooms);
  } catch (err) {
    next(err);
  }
});

/**
 * Get room by ID
 * GET /api/rooms/:id
 */
router.get('/:id', async (req, res, next) => {
  try {
    const room = await getRoom(req.params.id);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    res.json(room);
  } catch (err) {
    next(err);
  }
});

/**
 * Update room
 * PUT /api/rooms/:id
 * Body: { name?, occupant_count?, notes?, is_active? }
 */
router.put('/:id', async (req, res, next) => {
  try {
    const { name, occupant_count, notes, is_active } = req.body;

    if (name !== undefined && name.trim().length === 0) {
      return res.status(400).json({ error: 'Room name cannot be empty' });
    }

    const room = await updateRoom(req.params.id, {
      name,
      occupant_count,
      notes,
      is_active
    });

    res.json(room);
  } catch (err) {
    next(err);
  }
});

/**
 * Deactivate room (soft delete)
 * DELETE /api/rooms/:id?soft=true
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const soft = req.query.soft === 'true';

    if (soft) {
      await deactivateRoom(req.params.id);
    } else {
      await deleteRoom(req.params.id);
    }

    res.json({ message: 'Room deleted successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
