/**
 * Room Service
 * Business logic for room management
 */

import Room from '../models/Room.js';
import House from '../models/House.js';

/**
 * Get or create default house
 * @returns {Object} House object
 */
export async function getOrCreateDefaultHouse() {
  try {
    const houses = await House.getAll();
    if (houses && houses.length > 0) {
      return houses[0];
    }

    // Create default house
    return await House.create({
      name: 'My Boarding House',
      admin_name: 'Admin',
      admin_email: null
    });
  } catch (err) {
    console.error('Error getting/creating default house:', err);
    throw err;
  }
}

/**
 * Create a new room
 * @param {Object} data - { name, occupant_count?, notes? }
 * @returns {Object} Created room
 */
export async function createRoom(data) {
  try {
    const house = await getOrCreateDefaultHouse();
    const roomData = {
      ...data,
      house_id: house.id,
      occupant_count: data.occupant_count || 1,
      is_active: true
    };
    return await Room.create(roomData);
  } catch (err) {
    console.error('Error creating room:', err);
    throw err;
  }
}

/**
 * Get room by ID
 * @param {string} roomId
 * @returns {Object} Room object or null
 */
export async function getRoom(roomId) {
  try {
    return await Room.getById(roomId);
  } catch (err) {
    console.error('Error getting room:', err);
    throw err;
  }
}

/**
 * Get all active rooms
 * @returns {Array<Object>} Active rooms
 */
export async function getAllRooms() {
  try {
    const house = await getOrCreateDefaultHouse();
    return await Room.getActiveByHouseId(house.id);
  } catch (err) {
    console.error('Error getting all rooms:', err);
    throw err;
  }
}

/**
 * Get all rooms including inactive
 * @returns {Array<Object>} All rooms
 */
export async function getAllRoomsIncludeInactive() {
  try {
    const house = await getOrCreateDefaultHouse();
    return await Room.getByHouseId(house.id, false);
  } catch (err) {
    console.error('Error getting all rooms:', err);
    throw err;
  }
}

/**
 * Update room
 * @param {string} roomId
 * @param {Object} data - { name?, occupant_count?, notes?, is_active? }
 * @returns {Object} Updated room
 */
export async function updateRoom(roomId, data) {
  try {
    return await Room.update(roomId, data);
  } catch (err) {
    console.error('Error updating room:', err);
    throw err;
  }
}

/**
 * Deactivate room (soft delete)
 * @param {string} roomId
 * @returns {Object} Deactivated room
 */
export async function deactivateRoom(roomId) {
  try {
    return await Room.deactivate(roomId);
  } catch (err) {
    console.error('Error deactivating room:', err);
    throw err;
  }
}

/**
 * Delete room permanently (hard delete)
 * @param {string} roomId
 */
export async function deleteRoom(roomId) {
  try {
    await Room.delete(roomId);
  } catch (err) {
    console.error('Error deleting room:', err);
    throw err;
  }
}

export default {
  getOrCreateDefaultHouse,
  createRoom,
  getRoom,
  getAllRooms,
  getAllRoomsIncludeInactive,
  updateRoom,
  deactivateRoom,
  deleteRoom
};
