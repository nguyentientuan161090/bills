# API Contract: Rooms Management

**Base Path**: `/api/rooms`  
**Authentication**: Not required for MVP (single admin use)

---

## POST /api/rooms

**Description**: Create a new room in the boarding house.

**Request**:
```json
{
  "name": "A",
  "occupant_count": 3,
  "notes": "Front room, has balcony"
}
```

**Fields**:
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | string | Yes | Room identifier (A, B, 101, etc.), 1-50 chars |
| `occupant_count` | int | Yes | Number of people, 1-10 |
| `notes` | string | No | Optional description |

**Response** (201 Created):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "A",
  "occupant_count": 3,
  "notes": "Front room, has balcony",
  "is_active": true,
  "created_at": "2026-12-08T16:00:00Z"
}
```

**Error Responses**:
- `400 Bad Request`: Invalid occupant_count or duplicate name
- `409 Conflict`: Room name already exists

---

## GET /api/rooms

**Description**: List all rooms.

**Query Parameters**:
| Param | Type | Required | Notes |
|-------|------|----------|-------|
| `active_only` | boolean | No | Default true (only show active rooms) |

**Response** (200 OK):
```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "A",
      "occupant_count": 3,
      "notes": "Front room",
      "is_active": true,
      "created_at": "2026-12-08T16:00:00Z"
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "name": "B",
      "occupant_count": 2,
      "notes": "",
      "is_active": true,
      "created_at": "2026-12-08T16:05:00Z"
    }
  ],
  "total": 2
}
```

---

## GET /api/rooms/:id

**Description**: Get room details with latest meter reading.

**Response** (200 OK):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "A",
  "occupant_count": 3,
  "notes": "Front room",
  "is_active": true,
  "latest_reading": {
    "billing_period": "2026-12",
    "reading_value": 12345.67,
    "reading_date": "2026-12-08",
    "consumption": 345.67
  },
  "created_at": "2026-12-08T16:00:00Z"
}
```

---

## PUT /api/rooms/:id

**Description**: Update room (name, occupant count, status).

**Request**:
```json
{
  "occupant_count": 4,
  "notes": "Now 4 people",
  "is_active": true
}
```

**Response** (200 OK):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "A",
  "occupant_count": 4,
  "notes": "Now 4 people",
  "is_active": true,
  "updated_at": "2026-12-08T16:30:00Z"
}
```

**Error Responses**:
- `400 Bad Request`: Invalid occupant_count
- `404 Not Found`: Room doesn't exist

---

## DELETE /api/rooms/:id

**Description**: Mark room as inactive (soft delete, not removed from history).

**Response** (200 OK):
```json
{
  "message": "Room A marked as inactive"
}
```

