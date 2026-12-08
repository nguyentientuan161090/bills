# Data Model: Electricity & Water Bill Calculator for Boarding House

**Phase**: 1 - Design  
**Date**: 2026-12-08  
**Reference**: [research.md](research.md)

---

## Entity Relationship Diagram (Conceptual)

```
House (1)
    ↓ owns many
Room (many, e.g., A, B, C)
    ↓ has many
MeterReading (many, electricity per room per month)
    ↓ 
Bill (1 per month: electricity + water for entire house)
    ↓ distributed to
BillShare (many: calculated per room)
    ↓ can have
Adjustment (many: manual add/deduct with notes)
```

---

## Entities & Schema

### 1. House

**Purpose**: Represents the boarding house. Single record per instance.

**Fields**:
| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique identifier |
| `name` | VARCHAR(255) | NOT NULL | House name or address (e.g., "Nhà trọ Tân Bình") |
| `admin_name` | VARCHAR(255) | NOT NULL | Admin/owner name |
| `admin_email` | VARCHAR(255) | | Admin email (optional for future notifications) |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation time |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update |

**Validation**:
- `name`: 1-255 characters
- `admin_name`: 1-255 characters

**State**: None (simple entity)

---

### 2. Room

**Purpose**: Individual room in the boarding house with its own electricity meter.

**Fields**:
| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique identifier |
| `house_id` | UUID | NOT NULL, FK(House) | Which house this room belongs to |
| `name` | VARCHAR(50) | NOT NULL | Room identifier (e.g., "A", "B", "101", "202") |
| `occupant_count` | INT | NOT NULL, DEFAULT 1 | Number of people living in room (for water calculation) |
| `notes` | TEXT | | Optional notes (e.g., "back room", "has balcony") |
| `is_active` | BOOLEAN | NOT NULL, DEFAULT true | Active = charges applied; inactive = skip |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | When room added |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update |

**Validation**:
- `name`: 1-50 characters, cannot be empty (usually single letter or number)
- `occupant_count`: 1-10 (reasonable for boarding house room)
- Composite constraint: (house_id, name) UNIQUE - no duplicate room names

**Relationships**:
- `house_id`: Foreign key to House

**State**: ACTIVE or INACTIVE (excludes from calculations if inactive)

---

### 3. MeterReading

**Purpose**: Electricity meter reading for one room in one billing period.

**Fields**:
| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique identifier |
| `house_id` | UUID | NOT NULL, FK(House) | Which house (denormalized for query speed) |
| `room_id` | UUID | NOT NULL, FK(Room) | Which room this reading is for |
| `billing_period` | VARCHAR(7) | NOT NULL | Format: YYYY-MM (e.g., "2026-12") |
| `reading_value` | DECIMAL(10, 2) | NOT NULL | Meter reading in kWh (positive, e.g., 12345.67) |
| `reading_date` | DATE | NOT NULL | Date reading was taken |
| `notes` | TEXT | | Optional (e.g., "meter replaced", "estimate") |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | When recorded in system |
| `updated_at` | TIMESTAMP | NOT NULL | When last updated |

**Validation**:
- `reading_value`: > 0, decimal with 2 places
- `reading_date`: Must be valid date, cannot be in future
- `billing_period`: Valid YYYY-MM format, cannot be future
- Composite constraint: (room_id, billing_period) UNIQUE - one reading per room per month
- If multiple readings entered for same period, later one replaces (or update existing)

**Relationships**:
- `house_id`: FK to House
- `room_id`: FK to Room

**State**: None (immutable after creation; can be updated if error)

**Calculated Field**:
- `consumption`: = current reading - previous month reading (calculated on demand, not stored)

---

### 4. Bill

**Purpose**: Monthly utility bill for entire house (electricity total + water total).

**Fields**:
| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique identifier |
| `house_id` | UUID | NOT NULL, FK(House) | Which house |
| `billing_period` | VARCHAR(7) | NOT NULL | YYYY-MM format |
| `electricity_total` | DECIMAL(12, 2) | NOT NULL | Total electricity bill in VND |
| `water_total` | DECIMAL(12, 2) | NOT NULL | Total water bill in VND (divided by occupants) |
| `electricity_total_kwh` | DECIMAL(10, 2) | NOT NULL | Total kWh used by all rooms |
| `total_occupants` | INT | NOT NULL | Total people across all rooms |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | When bill recorded |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | When bill last updated |
| `notes` | TEXT | | Optional (e.g., "includes maintenance fee") |

**Validation**:
- `electricity_total` > 0, `water_total` >= 0
- `billing_period`: Valid YYYY-MM, cannot be future
- `electricity_total_kwh`: Sum of all room readings for this period (calculated, validated)
- `total_occupants`: Sum of occupant_count for all active rooms (calculated, validated)
- Composite constraint: (house_id, billing_period) UNIQUE

**Relationships**:
- `house_id`: FK to House
- Derived from: MeterReading (sum of all room readings), Room (count of occupants)

**State**: PENDING (can be edited) → FINALIZED (locked for export)

---

### 5. BillShare

**Purpose**: Calculated electricity and water share for one room in one billing period.

**Fields**:
| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique identifier |
| `bill_id` | UUID | NOT NULL, FK(Bill) | Which bill this is part of |
| `room_id` | UUID | NOT NULL, FK(Room) | Which room |
| `electricity_kwh` | DECIMAL(10, 2) | NOT NULL | kWh used by this room |
| `electricity_price_per_kwh` | DECIMAL(8, 2) | NOT NULL | Calculated: bill.electricity_total / bill.electricity_total_kwh |
| `electricity_amount` | DECIMAL(12, 2) | NOT NULL | Room's electricity share = kWh × price/kWh |
| `occupant_count` | INT | NOT NULL | Number of people in this room (for water) |
| `water_price_per_person` | DECIMAL(8, 2) | NOT NULL | Calculated: bill.water_total / bill.total_occupants |
| `water_amount` | DECIMAL(12, 2) | NOT NULL | Room's water share = occupant_count × price/person |
| `subtotal` | DECIMAL(12, 2) | NOT NULL | Calculated: electricity_amount + water_amount |
| `calculated_at` | TIMESTAMP | NOT NULL | When calculated |

**Validation**:
- `electricity_kwh`: >= 0 (can be 0 if room unused)
- `electricity_amount` = `electricity_kwh` × `electricity_price_per_kwh`
- `water_amount` = `occupant_count` × `water_price_per_person`
- `subtotal` = `electricity_amount` + `water_amount`
- Composite constraint: (bill_id, room_id) UNIQUE

**Relationships**:
- `bill_id`: FK to Bill
- `room_id`: FK to Room
- Derived from: Bill (prices), MeterReading (kWh), Room (occupant_count)

**State**: CALCULATED (read-only after generation)

---

### 6. Adjustment

**Purpose**: Manual add/deduct per room (repairs, cleaning surcharge, discounts, etc.) with notes.

**Fields**:
| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique identifier |
| `bill_id` | UUID | NOT NULL, FK(Bill) | Which bill this adjustment applies to |
| `room_id` | UUID | NOT NULL, FK(Room) | Which room |
| `amount` | DECIMAL(12, 2) | NOT NULL | Amount in VND (can be positive or negative) |
| `description` | VARCHAR(255) | NOT NULL | Reason (e.g., "Cleaning fee", "Water leak discount", "Surcharge") |
| `notes` | TEXT | | Detailed explanation |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | When added |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | When last updated |

**Validation**:
- `amount`: Can be positive (charge) or negative (discount), not zero
- `description`: 1-255 characters, mandatory (transparency)
- `notes`: Optional but recommended for disputes

**Relationships**:
- `bill_id`: FK to Bill
- `room_id`: FK to Room

**State**: None (immutable after creation; can be deleted/updated if admin corrects)

---

## Calculated Fields

**BillShare.final_amount**:
```
= subtotal + SUM(adjustments for this room in this bill)
= (electricity_amount + water_amount) + adjustments
```

**Bill.total_amount** (implicit):
```
= SUM(BillShare.final_amount for all rooms in this bill)
```

---

## Validation Rules

### Input Validation

**MeterReading**:
- Must be positive
- Cannot be in future
- Cannot enter 2 readings for same room + month (replace instead)

**Room**:
- Occupant count 1-10
- Cannot create inactive room (only mark after creation)

**Bill**:
- Both electricity_total and water_total must be >= 0
- Cannot create for future period
- System auto-calculates electricity_total_kwh and total_occupants

**Adjustment**:
- Amount cannot be 0
- Description mandatory
- Amount can be positive or negative

### Business Logic Validation

**Electricity Calculation**:
```
price_per_kwh = electricity_total / electricity_total_kwh
(handle divide-by-zero if no consumption)

room_electricity = room_kwh × price_per_kwh
```

**Water Calculation**:
```
price_per_person = water_total / total_occupants
room_water = occupant_count × price_per_person
```

**Final Amount**:
```
room_final = electricity + water + SUM(adjustments)
```

**Data Integrity**:
- SUM(all BillShare.electricity_amount) ≈ electricity_total (within rounding)
- SUM(all BillShare.water_amount) = water_total (exact)
- SUM(all BillShare.final_amount) = SUM(all adjustments) + electricity_total + water_total

---

## Rounding & Precision

- **Storage**: All amounts stored with 2 decimal places (VND cents)
- **Display**: Format as VND with comma thousands separator
- **Calculation**: Use precise decimal arithmetic (not float)
- **Rounding**: Round to nearest 100 VND for final display (Vietnam standard)

---

## State Machines

### Room Status

```
ACTIVE (normal)
  ↓ (admin marks inactive)
INACTIVE (skip from calculations)
```

### Bill Status (implicit)

```
PENDING (can edit electricity_total, water_total, adjustments)
  ↓ (admin clicks "Finalize")
FINALIZED (locked, can export, cannot change calculations)
```

---

## Sample Data Flow

**Example Setup**:
```
House: "Nhà trọ Tân Bình"
Rooms: A (3 people), B (2 people), C (1 person) = 6 total
```

**Month: 2026-12**:
```
Readings:
  Room A: 100 kWh
  Room B: 150 kWh
  Room C: 50 kWh
  Total: 300 kWh

Bill entered:
  Electricity: 1,500,000 VND
  Water: 600,000 VND

Calculations:
  Price/kWh = 1,500,000 / 300 = 5,000 VND/kWh
  Price/person = 600,000 / 6 = 100,000 VND/person

BillShare:
  Room A: (100 × 5,000) + (3 × 100,000) = 500,000 + 300,000 = 800,000
  Room B: (150 × 5,000) + (2 × 100,000) = 750,000 + 200,000 = 950,000
  Room C: (50 × 5,000) + (1 × 100,000) = 250,000 + 100,000 = 350,000
  Total: 800,000 + 950,000 + 350,000 = 2,100,000 ✓

Adjustments (optional):
  Room A: -50,000 "Water leak discount"
  Room B: +100,000 "Air conditioner surcharge"

Final amounts:
  Room A: 800,000 - 50,000 = 750,000
  Room B: 950,000 + 100,000 = 1,050,000
  Room C: 350,000
```

---

## Assumptions & Constraints

- **One meter per room**: Electricity tracked per room only
- **No sub-metering for water**: Water is shared/common meter
- **Monthly periods**: YYYY-MM format, one bill per month
- **No time zones**: All dates in local timezone (single boarding house)
- **Immutable history**: Past readings/bills/adjustments cannot be deleted
- **Manual entry**: No automatic meter reading IoT
- **Admin-driven**: Single admin/owner manages everything
- **No payment tracking**: Just calculation and export
- **Room names simple**: Usually A-Z or 101-120 format

---

## Future Scaling

- **Multi-property**: Add property_id to support multiple boarding houses
- **Sub-metering**: Add water meter per room if installed
- **Payment tracking**: Add Payment entity to track who paid
- **Notifications**: Add notification table for alerts
- **Audit log**: Track all changes with timestamps and user info
- **Multiple billing cycles**: Support non-monthly periods
