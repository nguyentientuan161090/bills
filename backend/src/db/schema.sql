-- Electricity & Water Bill Calculator Schema
-- SQLite 3.x with foreign keys enabled

-- House: Represents the boarding house
CREATE TABLE IF NOT EXISTS House (
  id TEXT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  admin_name VARCHAR(255) NOT NULL,
  admin_email VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Room: Individual rooms in the house
CREATE TABLE IF NOT EXISTS Room (
  id TEXT PRIMARY KEY,
  house_id TEXT NOT NULL,
  name VARCHAR(50) NOT NULL,
  occupant_count INTEGER NOT NULL DEFAULT 1 CHECK (occupant_count >= 1 AND occupant_count <= 10),
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (house_id) REFERENCES House(id) ON DELETE CASCADE,
  UNIQUE (house_id, name)
);

-- MeterReading: Electricity meter readings per room per month
CREATE TABLE IF NOT EXISTS MeterReading (
  id TEXT PRIMARY KEY,
  house_id TEXT NOT NULL,
  room_id TEXT NOT NULL,
  billing_period VARCHAR(7) NOT NULL,
  reading_value DECIMAL(10, 2) NOT NULL CHECK (reading_value > 0),
  reading_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (house_id) REFERENCES House(id) ON DELETE CASCADE,
  FOREIGN KEY (room_id) REFERENCES Room(id) ON DELETE CASCADE,
  UNIQUE (room_id, billing_period)
);

-- Bill: Monthly utility bill for the entire house
CREATE TABLE IF NOT EXISTS Bill (
  id TEXT PRIMARY KEY,
  house_id TEXT NOT NULL,
  billing_period VARCHAR(7) NOT NULL,
  electricity_total DECIMAL(12, 2) NOT NULL CHECK (electricity_total > 0),
  water_total DECIMAL(12, 2) NOT NULL CHECK (water_total >= 0),
  electricity_total_kwh DECIMAL(10, 2) NOT NULL,
  total_occupants INTEGER NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  FOREIGN KEY (house_id) REFERENCES House(id) ON DELETE CASCADE,
  UNIQUE (house_id, billing_period)
);

-- BillShare: Calculated electricity and water share per room per bill
CREATE TABLE IF NOT EXISTS BillShare (
  id TEXT PRIMARY KEY,
  bill_id TEXT NOT NULL,
  room_id TEXT NOT NULL,
  electricity_kwh DECIMAL(10, 2) NOT NULL CHECK (electricity_kwh >= 0),
  electricity_price_per_kwh DECIMAL(8, 2) NOT NULL,
  electricity_amount DECIMAL(12, 2) NOT NULL,
  occupant_count INTEGER NOT NULL,
  water_price_per_person DECIMAL(8, 2) NOT NULL,
  water_amount DECIMAL(12, 2) NOT NULL,
  subtotal DECIMAL(12, 2) NOT NULL,
  calculated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bill_id) REFERENCES Bill(id) ON DELETE CASCADE,
  FOREIGN KEY (room_id) REFERENCES Room(id) ON DELETE CASCADE,
  UNIQUE (bill_id, room_id)
);

-- Adjustment: Manual add/deduct per room with notes
CREATE TABLE IF NOT EXISTS Adjustment (
  id TEXT PRIMARY KEY,
  bill_id TEXT NOT NULL,
  room_id TEXT NOT NULL,
  amount DECIMAL(12, 2) NOT NULL CHECK (amount != 0),
  description VARCHAR(255) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bill_id) REFERENCES Bill(id) ON DELETE CASCADE,
  FOREIGN KEY (room_id) REFERENCES Room(id) ON DELETE CASCADE
);

-- Indexes for query performance
CREATE INDEX IF NOT EXISTS idx_room_house_id ON Room(house_id);
CREATE INDEX IF NOT EXISTS idx_meterreading_house_id ON MeterReading(house_id);
CREATE INDEX IF NOT EXISTS idx_meterreading_room_id ON MeterReading(room_id);
CREATE INDEX IF NOT EXISTS idx_meterreading_period ON MeterReading(billing_period);
CREATE INDEX IF NOT EXISTS idx_bill_house_id ON Bill(house_id);
CREATE INDEX IF NOT EXISTS idx_bill_period ON Bill(billing_period);
CREATE INDEX IF NOT EXISTS idx_billshare_bill_id ON BillShare(bill_id);
CREATE INDEX IF NOT EXISTS idx_billshare_room_id ON BillShare(room_id);
CREATE INDEX IF NOT EXISTS idx_adjustment_bill_id ON Adjustment(bill_id);
CREATE INDEX IF NOT EXISTS idx_adjustment_room_id ON Adjustment(room_id);
