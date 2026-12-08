# Electricity & Water Bill Calculator

Simple web app to calculate electricity and water bills for a boarding house.

**Features**:
- 🏠 Add rooms with occupant count
- ⚡ Track electricity meter readings per room
- 💧 Automatic water bill calculation (divided by occupants)
- 💰 Fair bill distribution (electricity by consumption, water by heads)
- 📊 View detailed bill breakdown
- 📥 Export bills as PDF/CSV
- 🔧 Manual adjustments with notes (charges/discounts)

---

## Project Structure

```
my-project/
├── backend/                    # Node.js + Express API
│   ├── src/
│   │   ├── models/            # Database models
│   │   ├── services/          # Business logic
│   │   ├── routes/            # API endpoints
│   │   ├── middleware/        # Express middleware
│   │   ├── utils/             # Utilities
│   │   ├── db/                # Database setup
│   │   └── server.js          # Express app
│   ├── tests/                 # Tests
│   ├── package.json
│   └── .env.example
│
├── frontend/                   # React + Vite UI
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API client
│   │   ├── utils/             # Utilities
│   │   ├── styles/            # CSS
│   │   ├── App.jsx
│   │   └── index.js
│   ├── tests/                 # Tests
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── .env.example
│
├── specs/                     # Design documents
│   └── 001-electricity-water-calculator/
│       ├── spec.md           # Requirements
│       ├── plan.md           # Architecture
│       ├── data-model.md     # Database schema
│       ├── research.md       # Design decisions
│       ├── tasks.md          # Implementation tasks
│       ├── quickstart.md     # Test guide
│       └── contracts/        # API specs
│
└── README.md
```

---

## Quick Start

### Prerequisites
- Node.js 16+ installed
- npm or yarn

### Setup Backend

```bash
cd backend
npm install
cp .env.example .env

# Run development server
npm run dev
# Server runs on http://localhost:3000
# API available at http://localhost:3000/api
```

### Setup Frontend

```bash
cd frontend
npm install
cp .env.example .env

# Run development server
npm run dev
# App opens at http://localhost:5173
```

---

## API Endpoints (Phase 2+)

### Rooms
- `POST /api/rooms` - Create room
- `GET /api/rooms` - List rooms
- `GET /api/rooms/:id` - Get room details
- `PUT /api/rooms/:id` - Update room

### Meter Readings
- `POST /api/meters/readings` - Record reading
- `GET /api/meters/readings` - List readings
- `PUT /api/meters/readings/:id` - Update reading
- `GET /api/meters/summary` - Get consumption summary

### Bills
- `POST /api/bills` - Create bill (auto-calculates shares)
- `GET /api/bills` - List bills
- `GET /api/bills/:id` - Get bill details
- `POST /api/bills/:billId/adjustments` - Add adjustment
- `GET /api/bills/:id/export?format=pdf|csv` - Export bill

---

## Implementation Roadmap

### Phase 1: Setup ✅ DONE
- Project structure
- Dependencies
- Basic server/app

### Phase 2: Foundational (Next)
- Database schema
- Models/entities
- API infrastructure

### Phase 3: User Story 1 - Rooms & Readings
- Add rooms
- Record electricity readings
- View consumption

### Phase 4: User Story 2 - Calculate Bills
- Create bills
- Auto-calculate shares
- Export PDF/CSV

### Phase 5-7: Additional Features
- Room management
- Manual adjustments
- Polish & testing

---

## Development

### Run Tests
```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

### Build for Production
```bash
# Backend - no build needed, runs directly
npm start

# Frontend
npm run build
# Output in dist/
```

---

## Documentation

- **[Specification](specs/001-electricity-water-calculator/spec.md)** - Requirements & user stories
- **[Design Plan](specs/001-electricity-water-calculator/plan.md)** - Architecture & tech stack
- **[Data Model](specs/001-electricity-water-calculator/data-model.md)** - Database schema
- **[API Contracts](specs/001-electricity-water-calculator/contracts/)** - Endpoint specs
- **[Tasks](specs/001-electricity-water-calculator/tasks.md)** - Implementation checklist
- **[Quickstart](specs/001-electricity-water-calculator/quickstart.md)** - Test scenarios

---

## Bill Calculation Formula

```
Electricity price/kWh = Total bill / Total kWh (all rooms)
Room electricity = Room kWh × price/kWh

Water price/person = Total water / Total occupants
Room water = Occupants × price/person

Room final = Room electricity + Room water ± Adjustments
```

**Example**:
- Room A: 100 kWh, 3 people
- Room B: 150 kWh, 2 people
- Room C: 50 kWh, 1 person
- Total: 1,500,000 VND electricity, 600,000 VND water

Result:
- Room A: (100×5,000) + (3×100,000) = 800,000
- Room B: (150×5,000) + (2×100,000) = 950,000
- Room C: (50×5,000) + (1×100,000) = 350,000

---

## Support

For issues or questions, refer to the design documents in `specs/001-electricity-water-calculator/`
