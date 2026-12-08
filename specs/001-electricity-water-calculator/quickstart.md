# Quickstart: Electricity & Water Bill Calculator for Boarding House

**Purpose**: End-to-end validation guide to verify the feature works correctly.  
**Time Estimate**: 10 minutes  
**Prerequisite**: Backend + Frontend running locally

---

## Setup Phase

### 1. Start the Application

**Backend** (Node.js):
```bash
cd backend
npm install
npm run dev
```
Expected: Server listens on `http://localhost:3000`

**Frontend** (React):
```bash
cd frontend
npm install
npm start
```
Expected: App opens at `http://localhost:3000` (or next available port)

---

## User Story 1: Add Rooms and Track Electricity Readings

### 2. Create Boarding House

**Action**: 
1. Open app in browser
2. See "Setup Boarding House" form
3. Enter:
   - House Name: "Nhà trọ Tân Bình"
   - Admin Name: "Nguyễn Tuấn"
4. Click "Create House"

**Expected Result**:
- ✅ House created
- ✅ Dashboard displayed with empty room list

---

### 3. Add Rooms

**Action**:
1. Navigate to "Rooms"
2. Click "Add Room"
3. Enter: Name="A", Occupants=3, Notes="Front room"
4. Click "Create"

**Repeat** for 2 more rooms:
- Room B: 2 occupants
- Room C: 1 occupant
- **Total**: 6 people

**Expected Result**:
- ✅ All 3 rooms listed
- ✅ Occupant counts correct
- ✅ Rooms ready for meter readings

---

### 4. Record Initial Meter Readings (November)

**Action**:
1. Navigate to "Meter Readings"
2. Click "Add Reading"
3. Select Room: "A", Value: "10000.00", Date: "2026-11-30"
4. Click "Save"

**Repeat** for Rooms B and C:
- Room B: 10000.00
- Room C: 10000.00

**Expected Result**:
- ✅ All readings stored with date 2026-11-30
- ✅ Billing period shows "2026-11"
- ✅ No consumption shown yet (first readings)

---

### 5. Record Month-End Readings (December)

**Action**:
1. Navigate to "Meter Readings" → "Add Reading"
2. For Room A:
   - Select Room: "A"
   - Value: "10100.00"
   - Date: "2026-12-08"
   - Click "Save"

**Repeat** for Rooms B and C:
- Room B: "10150.00" (used 150 kWh)
- Room C: "10050.00" (used 50 kWh)

**Expected Result**:
- ✅ Readings saved with billing period "2026-12"
- ✅ View consumption summary shows:
  - Room A: 100 kWh (33%)
  - Room B: 150 kWh (50%)
  - Room C: 50 kWh (17%)
  - Total: 300 kWh

---

## User Story 2: Calculate Bills

### 6. Create Monthly Bill

**Action**:
1. Navigate to "Bills" → "New Bill"
2. Enter:
   - Billing Period: "2026-12"
   - Electricity Total: "1,500,000" VND
   - Water Total: "600,000" VND
   - Notes: (leave empty)
3. Click "Create"

**Expected Result**:
- ✅ Bill created with auto-calculated shares:

| Room | Electricity | Water | Total |
|------|------------|-------|-------|
| A | 500,000 (100×5,000) | 300,000 (3×100,000) | 800,000 |
| B | 750,000 (150×5,000) | 200,000 (2×100,000) | 950,000 |
| C | 250,000 (50×5,000) | 100,000 (1×100,000) | 350,000 |
| **Total** | **1,500,000** | **600,000** | **2,100,000** |

**Calculation breakdown**:
- Electricity price/kWh = 1,500,000 / 300 = **5,000 VND/kWh**
- Water price/person = 600,000 / 6 = **100,000 VND/person**

---

### 7. Verify Bill Details

**Action**:
1. Click on the created bill to view details
2. Expand Room A details

**Expected Result**:
- ✅ Shows:
  - Electricity: 100 kWh × 5,000 = 500,000 ✓
  - Water: 3 people × 100,000 = 300,000 ✓
  - Subtotal: 800,000 ✓
  - Adjustments: (none yet)
  - Final: 800,000 ✓

---

## User Story 3: Manage Rooms

### 8. Update Room (Change Occupants)

**Action**:
1. Navigate to "Rooms"
2. Click on "Room B"
3. Update: Occupants from 2 → 4
4. Click "Save"

**Expected Result**:
- ✅ Room B updated
- ✅ Occupant count changed to 4

**Note**: Bill already created with old data (2 people), so won't auto-update. Next month's bill will use 4 people.

---

## User Story 4: View and Export Bills

### 9. View Bill Summary

**Action**:
1. Navigate to "Bills"
2. Click on "2026-12" bill

**Expected Result**:
- ✅ Full breakdown displayed:
  - Room A: 800,000 (500k electric + 300k water)
  - Room B: 950,000 (750k electric + 200k water)
  - Room C: 350,000 (250k electric + 100k water)
  - Grand Total: 2,100,000

---

### 10. Export Bill as PDF

**Action**:
1. On bill details page, click "Export as PDF"
2. File downloads

**Expected Result**:
- ✅ PDF generated and downloaded
- ✅ PDF contains:
  - House name: "Nhà trọ Tân Bình"
  - Billing period: "2026-12"
  - All room details with calculations
  - Grand total: 2,100,000

**Example PDF content**:
```
╔════════════════════════════════════════════════════════════╗
║           Nhà trọ Tân Bình - Hóa Đơn Tháng 12/2026        ║
╚════════════════════════════════════════════════════════════╝

Hóa Đơn Chung:
  Điện: 1,500,000 VND (300 kWh @ 5,000/kWh)
  Nước: 600,000 VND (6 người @ 100,000/người)
  ─────────────────────
  Tổng: 2,100,000 VND

Chi Tiết Phòng:
┌─────┬────────────┬──────────┬──────────┬────────────┐
│Phòng│ Điện (kWh) │Tiền Điện │Nước (ng) │ Tiền Nước  │
├─────┼────────────┼──────────┼──────────┼────────────┤
│  A  │    100     │  500,000 │    3     │  300,000   │
│  B  │    150     │  750,000 │    2     │  200,000   │
│  C  │     50     │  250,000 │    1     │  100,000   │
└─────┴────────────┴──────────┴──────────┴────────────┘

Tổng Cộng: 2,100,000 VND
```

---

## User Story 5: Track Adjustments

### 11. Add Adjustment (Discount)

**Action**:
1. On bill details page, click "Add Adjustment"
2. Select Room: "A"
3. Enter:
   - Amount: "-50,000" (discount)
   - Description: "Water leak discount"
   - Notes: "Fixed leak on 2026-12-05, waive 50k"
4. Click "Add"

**Expected Result**:
- ✅ Adjustment saved and displayed under Room A
- ✅ Room A final amount updated: 800,000 - 50,000 = 750,000

---

### 12. Add Adjustment (Surcharge)

**Action**:
1. Click "Add Adjustment"
2. Select Room: "B"
3. Enter:
   - Amount: "+100,000" (surcharge)
   - Description: "Air conditioner surcharge"
   - Notes: "Heavy usage detected"
4. Click "Add"

**Expected Result**:
- ✅ Adjustment added
- ✅ Room B final amount: 950,000 + 100,000 = 1,050,000

---

### 13. View Updated Bill

**Action**:
1. Refresh bill details page

**Expected Result**:
- ✅ Updated breakdown:
  - Room A: 750,000 (800,000 - 50,000)
  - Room B: 1,050,000 (950,000 + 100,000)
  - Room C: 350,000 (no adjustments)
  - **New Grand Total: 2,150,000**

---

### 14. Export Updated Bill as CSV

**Action**:
1. Click "Export as CSV"
2. File downloads

**Expected Result**:
- ✅ CSV file contains updated amounts with adjustments

**CSV Content**:
```
Nhà trọ Tân Bình - Hóa đơn tháng 12/2026
Điện,1500000
Nước,600000
Tổng,2100000

Phòng,Điện (kWh),Tiền Điện,Nước (người),Tiền Nước,Điều Chỉnh,Tổng
A,100.00,500000,3,300000,-50000,750000
B,150.00,750000,2,200000,100000,1050000
C,50.00,250000,1,100000,0,350000

Tổng Cộng,2150000
```

---

## Edge Case Validation

### 15. Prevent Invalid Readings

**Action**:
1. Try to add meter reading with value: "-100"

**Expected Result**:
- ✅ Validation error: "Reading must be positive"

---

### 16. Prevent Future Dates

**Action**:
1. Try to add reading with date: "2026-12-25" (future)

**Expected Result**:
- ✅ Validation error: "Reading date cannot be in future"

---

### 17. Prevent Duplicate Bills

**Action**:
1. Try to create another bill for "2026-12"

**Expected Result**:
- ✅ Error: "Bill already exists for this period"

---

## Success Checklist

- [ ] House created successfully
- [ ] 3 rooms added with correct occupant counts
- [ ] November meter readings entered (initial)
- [ ] December meter readings entered (current)
- [ ] Consumption calculated correctly (A:100, B:150, C:50 = 300 total)
- [ ] Bill created with correct calculations
  - [ ] Price/kWh = 1.5M / 300 = 5,000 ✓
  - [ ] Price/person = 600k / 6 = 100,000 ✓
  - [ ] Room shares sum to totals ✓
- [ ] Adjustments added and reflected in final amounts
- [ ] Bill exported as PDF
- [ ] Bill exported as CSV
- [ ] Invalid inputs caught with errors
- [ ] All calculations verified correct

---

## Related Documentation

- [Data Model](data-model.md) - Entity definitions and calculations
- [API Contracts](contracts/) - Endpoint specifications
  - [Rooms API](contracts/rooms.md)
  - [Meters API](contracts/meters.md)
  - [Bills API](contracts/bills.md)

