# Feature Specification: Electricity & Water Bill Calculator for Boarding House

**Feature Branch**: `001-electricity-water-calculator`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "Tôi muốn tạo 1 trang web tính tiền điện nước cho người ở trọ"

**Model**: Each room has own electricity meter. Water is shared (calculated per person). Support manual adjustments.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Add Rooms and Track Electricity Readings (Priority: P1)

Admin needs to set up rooms and record electricity meter readings for each room, so the system can calculate consumption per room.

**Why this priority**: Core functionality - electricity is tracked per room, this is the foundation.

**Independent Test**: Add 3 rooms, enter electricity readings, verify consumption calculated correctly.

**Acceptance Scenarios**:

1. **Given** system initialized, **When** adding Room A with bed count, **Then** room stored with capacity
2. **Given** room exists, **When** entering electricity reading (1000 kWh), **Then** system stores with date and enters calculations
3. **Given** previous and current readings exist, **When** viewing consumption, **Then** system shows: 1050 - 1000 = 50 kWh ✓
4. **Given** readings entered, **When** viewing history, **Then** all readings shown with dates and values

---

### User Story 2 - Calculate Bills (Electricity by Consumption, Water by Heads) (Priority: P1)

Admin needs to enter total bill amounts and have system automatically calculate each room's share.

**Why this priority**: Core purpose - calculate fairly who pays what.

**Independent Test**: Enter electricity bill 1.5M, water bill 1M, verify room shares calculated correctly.

**Acceptance Scenarios**:

1. **Given** electricity readings for rooms A(100kWh), B(150kWh), C(50kWh), total 1.5M VND, **When** calculating, **Then** price/kWh = 1.5M/300 = 5000, Room A = 100×5000 = 500k ✓
2. **Given** rooms A(3 people), B(4 people), C(3 people), water bill 1M, **When** calculating, **Then** price/person = 1M/10 = 100k, Room A = 3×100k = 300k ✓
3. **Given** bill shares calculated, **When** viewing, **Then** total of all shares = total bill
4. **Given** manual adjustment needed, **When** adding note (-50k "repair deduction"), **Then** room total adjusted and noted

---

### User Story 3 - Manage Rooms (Priority: P2)

Admin needs to add/update room info (name, bed count) so water bill can be calculated correctly.

**Why this priority**: Important for accurate water calculation based on occupants.

**Independent Test**: Add 3 rooms with different bed counts, verify water shares calculated per person.

**Acceptance Scenarios**:

1. **Given** new room setup, **When** adding "Room A, 3 beds", **Then** room stored with capacity
2. **Given** room exists, **When** updating bed count (3→4 people), **Then** water calculation updated
3. **Given** multiple rooms exist, **When** viewing list, **Then** all rooms shown with names, bed counts, latest readings

---

### User Story 4 - View and Export Bill Breakdown (Priority: P2)

Admin/room owners need to see detailed breakdown and export for reference.

**Why this priority**: Transparency and record keeping.

**Independent Test**: Calculate bills, verify breakdown, export as PDF/CSV.

**Acceptance Scenarios**:

1. **Given** bills calculated, **When** viewing summary, **Then** each room shows: electricity amount, water amount, adjustments, total owed
2. **Given** bill details exist, **When** exporting, **Then** can download as PDF or CSV with room names and amounts
3. **Given** previous bills exist, **When** viewing history, **Then** can see all past billing periods and amounts

---

### User Story 5 - Track Adjustments & Notes (Priority: P2)

Admin needs to add manual adjustments (repairs, surcharges, discounts) with notes for transparency.

**Why this priority**: Real-world boarding houses often have additional charges beyond utility bills.

**Independent Test**: Add adjustment (+50k for cleaning), verify room total updated with note.

**Acceptance Scenarios**:

1. **Given** bill calculated, **When** adding adjustment "+50k for cleaning", **Then** note saved and amount added to relevant room(s)
2. **Given** adjustment exists, **When** viewing bill, **Then** shows itemized breakdown including adjustment and reason
3. **Given** multiple adjustments, **When** exporting, **Then** all adjustments listed with dates and notes

---

### Edge Cases

- What if a reading wasn't entered for a month? (manual entry of previous data or skip month)
- What if meter rolls over/resets? (manual correction or note)
- What if one room uses zero electricity? (shows 0 kWh, pays 0)
- What if occupancy changes mid-month? (admin notes it, pays adjusted amount)
- What if water reading doesn't exist? (use previous month or admin enters manually)

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow recording electricity meter reading for each room (kWh)
- **FR-002**: System MUST allow entering total electricity bill amount for entire house
- **FR-003**: System MUST calculate price/kWh = total bill / total kWh consumed
- **FR-004**: System MUST calculate each room's electricity share = room kWh × price/kWh
- **FR-005**: System MUST allow entering total water bill amount for entire house
- **FR-006**: System MUST calculate price/person = water bill / total occupants
- **FR-007**: System MUST calculate each room's water share = occupants × price/person
- **FR-008**: System MUST allow adding manual adjustments with optional notes
- **FR-009**: System MUST display final amount per room = electricity + water ± adjustments
- **FR-010**: System MUST validate positive values and date inputs
- **FR-011**: System MUST persist all data and handle multiple billing periods
- **FR-012**: System MUST export bill breakdown as PDF/CSV with room names and amounts
- **FR-013**: System MUST NOT require payment tracking (just calculation for now)

### Key Entities

- **Roommate**: Name, check-in date, check-out date, contact info, status (active/inactive)
- **Meter Reading**: Type (electricity/water), value (number), date, entered by (roommate), billing period
- **Consumption**: Meter type, start reading, end reading, calculated consumption, billing period
- **Bill**: Billing period, total electricity charge, total water charge, total amount, distribution details
- **Bill Share**: Roommate, bill period, consumption amount, calculated share, status (paid/unpaid), payment date
- **Payment**: Roommate, bill period, amount paid, date paid, notes

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Admin can enter readings and bills, system auto-calculates room shares in <2 minutes
- **SC-002**: Bill calculations accurate to ±100 VND (account for rounding only)
- **SC-003**: Each room's total = electricity + water ± adjustments exactly (no data loss)
- **SC-004**: Can handle 10-20 rooms without performance issues
- **SC-005**: Historical data persists through 12+ months
- **SC-006**: Can export bill breakdown as readable PDF/CSV

## Assumptions

- One person (admin/you) will manage the system initially
- Electricity meter per room, water is shared/common meter (no per-room water meter)
- Billing period is monthly
- Meter readings in kWh for electricity, VND for bill amounts
- No automatic IoT - manual entry of readings
- No payment processing - just calculation and export
- Simple access (single user or basic share link)
- Users read the notes/adjustments to understand deductions
- Bill amounts are fixed (no time-of-use pricing variations)
