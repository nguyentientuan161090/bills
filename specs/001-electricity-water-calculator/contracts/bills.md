# API Contract: Bills & Calculations

**Base Path**: `/api/bills`

---

## POST /api/bills

**Description**: Create monthly bill with electricity and water totals.

**Request**:
```json
{
  "billing_period": "2026-12",
  "electricity_total": 1500000.00,
  "water_total": 600000.00,
  "notes": "Including maintenance fee"
}
```

**Fields**:
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `billing_period` | string | Yes | YYYY-MM |
| `electricity_total` | number | Yes | Total bill in VND |
| `water_total` | number | Yes | Total bill in VND |
| `notes` | string | No | Optional |

**Response** (201 Created):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440200",
  "billing_period": "2026-12",
  "electricity_total": 1500000.00,
  "water_total": 600000.00,
  "electricity_total_kwh": 300.00,
  "total_occupants": 6,
  "shares": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440210",
      "room_id": "550e8400-e29b-41d4-a716-446655440000",
      "room_name": "A",
      "electricity_kwh": 100.00,
      "electricity_amount": 500000.00,
      "occupant_count": 3,
      "water_amount": 300000.00,
      "subtotal": 800000.00
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440211",
      "room_id": "550e8400-e29b-41d4-a716-446655440001",
      "room_name": "B",
      "electricity_kwh": 150.00,
      "electricity_amount": 750000.00,
      "occupant_count": 2,
      "water_amount": 200000.00,
      "subtotal": 950000.00
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440212",
      "room_id": "550e8400-e29b-41d4-a716-446655440002",
      "room_name": "C",
      "electricity_kwh": 50.00,
      "electricity_amount": 250000.00,
      "occupant_count": 1,
      "water_amount": 100000.00,
      "subtotal": 350000.00
    }
  ],
  "total_calculated": 2100000.00,
  "created_at": "2026-12-08T16:00:00Z"
}
```

**Logic**:
1. Fetches all active rooms with current billing period meter readings
2. Calculates price/kWh = electricity_total / sum of all kWh
3. Calculates price/person = water_total / sum of all occupants
4. Creates BillShare for each room
5. Auto-validates sum of shares = total bill

**Error Responses**:
- `400 Bad Request`: Invalid period or negative amounts
- `404 Not Found`: No meter readings exist for this period
- `409 Conflict`: Bill already exists for this period

---

## GET /api/bills

**Description**: List all bills.

**Query Parameters**:
| Param | Type | Required | Notes |
|-------|------|----------|-------|
| `billing_period` | string | No | Filter by YYYY-MM |
| `limit` | int | No | Default 100 |

**Response** (200 OK):
```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440200",
      "billing_period": "2026-12",
      "electricity_total": 1500000.00,
      "water_total": 600000.00,
      "total_calculated": 2100000.00,
      "created_at": "2026-12-08T16:00:00Z"
    }
  ],
  "total": 1
}
```

---

## GET /api/bills/:id

**Description**: Get full bill details with all room shares and adjustments.

**Response** (200 OK):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440200",
  "billing_period": "2026-12",
  "electricity_total": 1500000.00,
  "water_total": 600000.00,
  "electricity_total_kwh": 300.00,
  "total_occupants": 6,
  "shares": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440210",
      "room_name": "A",
      "electricity_kwh": 100.00,
      "electricity_price_per_kwh": 5000.00,
      "electricity_amount": 500000.00,
      "occupant_count": 3,
      "water_price_per_person": 100000.00,
      "water_amount": 300000.00,
      "subtotal": 800000.00,
      "adjustments": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440220",
          "amount": -50000.00,
          "description": "Water leak discount",
          "notes": "Fixed leak on 2026-12-05"
        }
      ],
      "final_amount": 750000.00
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440211",
      "room_name": "B",
      "electricity_amount": 750000.00,
      "water_amount": 200000.00,
      "subtotal": 950000.00,
      "adjustments": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440221",
          "amount": 100000.00,
          "description": "Air conditioner surcharge",
          "notes": "Heavy usage detected"
        }
      ],
      "final_amount": 1050000.00
    },
    {
      "room_name": "C",
      "subtotal": 350000.00,
      "adjustments": [],
      "final_amount": 350000.00
    }
  ],
  "grand_total": 2150000.00,
  "created_at": "2026-12-08T16:00:00Z"
}
```

---

## POST /api/bills/:billId/adjustments

**Description**: Add manual adjustment (charge or discount) to a room's bill share.

**Request**:
```json
{
  "room_id": "550e8400-e29b-41d4-a716-446655440000",
  "amount": -50000,
  "description": "Water leak discount",
  "notes": "Fixed leak on 2026-12-05, waive 50k"
}
```

**Fields**:
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `room_id` | UUID | Yes | Which room |
| `amount` | number | Yes | VND (positive = charge, negative = discount) |
| `description` | string | Yes | Reason (transparency) |
| `notes` | string | No | Detailed explanation |

**Response** (201 Created):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440220",
  "bill_id": "550e8400-e29b-41d4-a716-446655440200",
  "room_id": "550e8400-e29b-41d4-a716-446655440000",
  "room_name": "A",
  "amount": -50000.00,
  "description": "Water leak discount",
  "notes": "Fixed leak on 2026-12-05",
  "created_at": "2026-12-08T16:00:00Z"
}
```

---

## DELETE /api/bills/:billId/adjustments/:adjId

**Description**: Remove an adjustment (if admin error).

**Response** (200 OK):
```json
{
  "message": "Adjustment removed"
}
```

---

## PUT /api/bills/:id/finalize

**Description**: Lock bill (cannot change electricity_total, water_total afterward).

**Response** (200 OK):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440200",
  "billing_period": "2026-12",
  "status": "FINALIZED",
  "finalized_at": "2026-12-08T17:00:00Z"
}
```

---

## GET /api/bills/:id/export

**Description**: Export bill as PDF or CSV.

**Query Parameters**:
| Param | Type | Required | Notes |
|-------|------|----------|-------|
| `format` | string | Yes | 'pdf' or 'csv' |

**Response**: 
- If format=pdf: Binary PDF file download
- If format=csv: CSV file download

**Example CSV output**:
```
Nhà trọ Tân Bình - Hóa đơn tháng 12/2026
===============================================

Điện:          1,500,000 VND
Nước:            600,000 VND
Tổng cộng:     2,100,000 VND

Phòng,Điện (kWh),Tiền điện,Nước (người),Tiền nước,Điều chỉnh,Tổng
A,100.00,500000,3,300000,-50000,750000
B,150.00,750000,2,200000,100000,1050000
C,50.00,250000,1,100000,0,350000

Tổng cộng: 2,150,000 VND
```

