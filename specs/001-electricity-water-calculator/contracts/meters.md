# API Contract: Meter Readings

**Base Path**: `/api/meters`

---

## POST /api/meters/readings

**Description**: Record electricity meter reading for a room.

**Request**:
```json
{
  "room_id": "550e8400-e29b-41d4-a716-446655440000",
  "reading_value": 12345.67,
  "reading_date": "2026-12-08",
  "notes": ""
}
```

**Fields**:
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `room_id` | UUID | Yes | Which room |
| `reading_value` | number | Yes | kWh reading, positive, 2 decimals |
| `reading_date` | ISO date | Yes | YYYY-MM-DD, cannot be future |
| `notes` | string | No | Optional (meter replaced, estimate, etc.) |

**Response** (201 Created):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440100",
  "room_id": "550e8400-e29b-41d4-a716-446655440000",
  "room_name": "A",
  "reading_value": 12345.67,
  "reading_date": "2026-12-08",
  "billing_period": "2026-12",
  "consumption": 345.67,
  "notes": "",
  "created_at": "2026-12-08T16:00:00Z"
}
```

**Logic**:
- Automatically calculates billing_period from reading_date
- Calculates consumption = current reading - previous month reading (if exists)
- If reading exists for this (room, billing_period), updates instead of creating duplicate

**Error Responses**:
- `400 Bad Request`: Invalid reading_value, negative, or future date
- `404 Not Found`: Room doesn't exist

---

## GET /api/meters/readings

**Description**: List all meter readings, optionally filtered.

**Query Parameters**:
| Param | Type | Required | Notes |
|-------|------|----------|-------|
| `room_id` | UUID | No | Filter by room |
| `billing_period` | string | No | Filter by YYYY-MM |
| `limit` | int | No | Default 100 |

**Response** (200 OK):
```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440100",
      "room_id": "550e8400-e29b-41d4-a716-446655440000",
      "room_name": "A",
      "reading_value": 12345.67,
      "reading_date": "2026-12-08",
      "billing_period": "2026-12",
      "consumption": 345.67,
      "notes": "",
      "created_at": "2026-12-08T16:00:00Z"
    }
  ],
  "total": 1
}
```

---

## PUT /api/meters/readings/:id

**Description**: Update a meter reading (if error).

**Request**:
```json
{
  "reading_value": 12346.00,
  "notes": "Corrected: was 12345.67"
}
```

**Response** (200 OK):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440100",
  "room_name": "A",
  "reading_value": 12346.00,
  "consumption": 346.00,
  "notes": "Corrected: was 12345.67",
  "updated_at": "2026-12-08T16:30:00Z"
}
```

---

## GET /api/meters/summary

**Description**: Get consumption summary for all rooms for a billing period.

**Query Parameters**:
| Param | Type | Required | Notes |
|-------|------|----------|-------|
| `billing_period` | string | Yes | YYYY-MM |

**Response** (200 OK):
```json
{
  "billing_period": "2026-12",
  "total_kwh": 300.00,
  "rooms": [
    {
      "room_id": "550e8400-e29b-41d4-a716-446655440000",
      "room_name": "A",
      "kwh": 100.00,
      "percentage": 33.33
    },
    {
      "room_id": "550e8400-e29b-41d4-a716-446655440001",
      "room_name": "B",
      "kwh": 150.00,
      "percentage": 50.00
    },
    {
      "room_id": "550e8400-e29b-41d4-a716-446655440002",
      "room_name": "C",
      "kwh": 50.00,
      "percentage": 16.67
    }
  ]
}
```

