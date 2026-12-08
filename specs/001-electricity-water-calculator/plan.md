# Implementation Plan: Electricity & Water Bill Calculator for Roommates

**Branch**: `001-electricity-water-calculator` | **Date**: 2026-12-08 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-electricity-water-calculator/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Build a simple web app for a boarding house to calculate utility bills per room. Each room has own electricity meter (tracked separately). Water is shared (divided by number of occupants). Admin enters readings and bills, system auto-calculates each room's share with support for manual adjustments. Focus: fast calculation, transparency, easy export.

## Technical Context

**Language/Version**: JavaScript (Node.js 18+) / React 18+ | Backend: Node.js with Express, Frontend: React

**Primary Dependencies**: 
- Backend: Express.js, SQLite (or PostgreSQL for scaling), bcrypt for simple auth
- Frontend: React, Axios for API calls, date-fns for date handling, recharts for charts (Phase 2)

**Storage**: SQLite (simple, file-based for MVP) or PostgreSQL (if multi-instance needed)

**Testing**: Jest (unit), Supertest (API integration), React Testing Library (component tests)

**Target Platform**: Web browser (Chrome, Firefox, Safari, Edge) - responsive design for desktop and tablet

**Project Type**: Web service (full-stack: React frontend + Node.js backend API)

**Performance Goals**: <200ms response time for bill calculations, single admin user, support 10-20 rooms

**Constraints**: 
- Payment tracking NOT required (just calculation for now)
- Real-time notifications not required
- Multi-tenant not supported (single house)
- <50MB database (10+ years of data for typical boarding house)

**Scale/Scope**: 
- Single boarding house per instance
- 10-20 rooms typical
- Electricity tracked per room, water shared/common
- Monthly billing cycles
- 12-month retention minimum

**Structure Decision**: Option 2 - Web application with separate frontend/backend

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Standards assumed:
- Code maintainable and testable
- Simple access (single admin, can add share link later)
- Database normalized for 12-month history
- Input validation for positive numbers and dates
- Privacy-first (no external tracking)

## Project Structure

### Documentation (this feature)

```text
specs/001-electricity-water-calculator/
├── plan.md              # This file
├── research.md          # Phase 0 output (tech research, auth approach, DB schema patterns)
├── data-model.md        # Phase 1 output (entity definitions, relationships, validation rules)
├── quickstart.md        # Phase 1 output (how to verify feature works end-to-end)
├── contracts/           # Phase 1 output (API endpoint specs)
│   ├── meters.md        # Meter reading endpoints
│   ├── bills.md         # Bill calculation endpoints
│   └── roommates.md     # Roommate management endpoints
└── tasks.md             # Phase 2 output (detailed implementation tasks)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── models/          # Database schemas
│   │   ├── House.js
│   │   ├── Room.js
│   │   ├── MeterReading.js
│   │   ├── Bill.js
│   │   ├── BillShare.js
│   │   └── Adjustment.js
│   ├── services/        # Business logic
│   │   ├── billCalculator.js    # Electricity/water calculation
│   │   ├── billService.js       # Bill CRUD
│   │   ├── roomService.js       # Room management
│   │   └── dataService.js       # Import/export
│   ├── routes/          # API endpoints
│   │   ├── rooms.js
│   │   ├── meters.js
│   │   ├── bills.js
│   │   └── health.js
│   ├── utils/           # Utilities
│   │   ├── validators.js
│   │   ├── formatters.js
│   │   └── pdf-export.js
│   ├── db/              # Database
│   │   ├── schema.sql
│   │   └── init.js
│   └── server.js
├── tests/
│   ├── billCalculator.test.js
│   └── routes.test.js
├── package.json
└── README.md

frontend/
├── src/
│   ├── components/      # React components
│   │   ├── RoomForm.jsx         # Add/edit room
│   │   ├── MeterForm.jsx        # Input electricity readings
│   │   ├── BillForm.jsx         # Enter bill amounts
│   │   ├── BillSummary.jsx      # Display breakdown
│   │   ├── AdjustmentForm.jsx   # Add/remove adjustments
│   │   └── Layout.jsx           # Main layout
│   ├── pages/           # Page components
│   │   ├── Dashboard.jsx
│   │   ├── Rooms.jsx
│   │   ├── Meters.jsx
│   │   ├── Bills.jsx
│   │   ├── History.jsx
│   │   └── Export.jsx
│   ├── services/        # API client
│   │   ├── api.js
│   │   ├── billCalculator.js
│   │   └── export.js
│   ├── utils/           # Utilities
│   │   ├── formatters.js
│   │   ├── validators.js
│   │   └── pdfGenerator.js
│   ├── styles/          # CSS
│   │   ├── App.css
│   │   └── components.css
│   ├── App.jsx
│   └── index.js
├── tests/
│   └── components.test.js
├── package.json
└── README.md
```

## Notes

- Simple single-user app (you manage it)
- Could add share link later if needed
- Core: fast calculation + transparency
- Not payments, just bills breakdown

## Next Steps

Ready for Phase 1 Design completion (data model + contracts already updated)
