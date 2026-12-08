# API Contract: Roommate Management

**Base Path**: `/api/roommates`  
**Authentication**: JWT token required  
**Household ID**: Extracted from JWT token

---

## Authentication & Access

**Admin Operations** (create, delete, update dates):
- Requires `role: 'admin'` in JWT token

**Member Operations** (view own details):
- Any authenticated user

---

## POST /api/auth/login

**Description**: Login and get JWT token.

**Request**:
```json
{
  "household_code": "ABC123",
  "username": "john",
  "password": "secret123"
}
```

**Fields**:
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `household_code` | string | Yes | 6-10 character code for joining household |
| `username` | string | Yes | Roommate username |
| `password` | string | Yes | Password (bcrypt hashed server-side) |

**Response** (200 OK):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440003",
    "name": "John Doe",
    "username": "john",
    "role": "admin",
    "household_id": "550e8400-e29b-41d4-a716-446655440001",
    "household_name": "123 Main St"
  },
  "expires_in": 86400
}
```

**JWT Token Contents**:
```json
{
  "sub": "550e8400-e29b-41d4-a716-446655440003",
  "household_id": "550e8400-e29b-41d4-a716-446655440001",
  "role": "admin",
  "iat": 1702053600,
  "exp": 1702140000
}
```

**Error Responses**:
- `400 Bad Request`: Missing fields
- `401 Unauthorized`: Invalid credentials or household_code

---

## POST /api/roommates

**Description**: Create a new roommate account (admin only).

**Request**:
```json
{
  "name": "John Doe",
  "username": "john",
  "password": "initialPassword123",
  "email": "john@example.com",
  "phone": "0912345678",
  "check_in_date": "2026-11-01",
  "role": "member"
}
```

**Fields**:
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | string | Yes | Full name, 1-255 chars |
| `username` | string | Yes | Username for login, unique in household |
| `password` | string | Yes | Initial password (user should change on first login) |
| `email` | string | No | Email address |
| `phone` | string | No | Phone number |
| `check_in_date` | ISO date | Yes | YYYY-MM-DD when they moved in |
| `role` | string | No | 'admin' or 'member', default 'member' |

**Response** (201 Created):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "household_id": "550e8400-e29b-41d4-a716-446655440001",
  "name": "John Doe",
  "username": "john",
  "email": "john@example.com",
  "phone": "0912345678",
  "role": "member",
  "check_in_date": "2026-11-01",
  "check_out_date": null,
  "status": "active",
  "created_at": "2026-12-08T16:00:00Z"
}
```

**Error Responses**:
- `400 Bad Request`: Invalid data (future check_in_date, invalid email)
- `409 Conflict`: Username already exists in this household
- `401 Unauthorized`: No/invalid JWT token
- `403 Forbidden`: Only admin can create roommates

---

## GET /api/roommates

**Description**: List all roommates (active and inactive).

**Query Parameters**:
| Param | Type | Required | Notes |
|-------|------|----------|-------|
| `status` | string | No | 'active', 'inactive', or 'all' (default 'all') |
| `limit` | int | No | Default 100 |
| `offset` | int | No | Default 0 |

**Response** (200 OK):
```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440003",
      "name": "John Doe",
      "username": "john",
      "email": "john@example.com",
      "phone": "0912345678",
      "role": "admin",
      "check_in_date": "2026-11-01",
      "check_out_date": null,
      "status": "active",
      "created_at": "2026-11-01T10:00:00Z"
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440004",
      "name": "Jane Smith",
      "username": "jane",
      "email": "jane@example.com",
      "phone": "0912345679",
      "role": "member",
      "check_in_date": "2026-11-15",
      "check_out_date": null,
      "status": "active",
      "created_at": "2026-11-15T14:00:00Z"
    }
  ],
  "total": 2,
  "limit": 100,
  "offset": 0
}
```

---

## GET /api/roommates/:id

**Description**: Get details of a specific roommate.

**Response** (200 OK):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "household_id": "550e8400-e29b-41d4-a716-446655440001",
  "name": "John Doe",
  "username": "john",
  "email": "john@example.com",
  "phone": "0912345678",
  "role": "admin",
  "check_in_date": "2026-11-01",
  "check_out_date": null,
  "status": "active",
  "created_at": "2026-11-01T10:00:00Z"
}
```

**Error Responses**:
- `404 Not Found`: Roommate doesn't exist
- `401 Unauthorized`: No/invalid JWT token

---

## PUT /api/roommates/:id

**Description**: Update roommate details (admin only). Can update dates, email, phone, role.

**Request**:
```json
{
  "email": "john.updated@example.com",
  "phone": "0912345680",
  "check_out_date": "2026-12-31",
  "role": "member"
}
```

**Fields** (all optional):
| Field | Type | Notes |
|-------|------|-------|
| `email` | string | New email |
| `phone` | string | New phone |
| `check_out_date` | ISO date | Mark as inactive (move out date) |
| `role` | string | 'admin' or 'member' |

**Response** (200 OK):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "name": "John Doe",
  "email": "john.updated@example.com",
  "phone": "0912345680",
  "check_out_date": "2026-12-31",
  "status": "inactive",
  "role": "member",
  "updated_at": "2026-12-08T16:30:00Z"
}
```

**Logic**:
- If `check_out_date` is set, automatically set `status = 'inactive'`
- Cannot set check_out_date before check_in_date

**Error Responses**:
- `400 Bad Request`: Invalid dates or role
- `404 Not Found`: Roommate doesn't exist
- `401 Unauthorized`: No/invalid JWT token
- `403 Forbidden`: Only admin can update roommates (or user can update own email/phone only)

---

## PUT /api/roommates/:id/password

**Description**: Change own password or reset user password (admin).

**Request**:
```json
{
  "current_password": "oldPassword123",
  "new_password": "newPassword456"
}
```

OR (admin resetting for another user):

```json
{
  "new_password": "newPassword456"
}
```

**Response** (200 OK):
```json
{
  "message": "Password updated"
}
```

**Error Responses**:
- `400 Bad Request`: Invalid password format
- `401 Unauthorized`: Current password is incorrect (when user changing own)
- `403 Forbidden`: Only admin or the user themselves can change password
- `404 Not Found`: User doesn't exist

---

## GET /api/roommates/me

**Description**: Get current logged-in user's details.

**Response** (200 OK):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "household_id": "550e8400-e29b-41d4-a716-446655440001",
  "name": "John Doe",
  "username": "john",
  "email": "john@example.com",
  "phone": "0912345678",
  "role": "admin",
  "check_in_date": "2026-11-01",
  "check_out_date": null,
  "status": "active"
}
```

---

## Household Management

### POST /api/households

**Description**: Create a new household (first-time setup).

**Request**:
```json
{
  "name": "123 Main Street",
  "admin_name": "John Doe",
  "admin_username": "john",
  "admin_password": "initialAdmin123"
}
```

**Response** (201 Created):
```json
{
  "household": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "name": "123 Main Street",
    "code": "ABC123XY"
  },
  "admin_user": {
    "id": "550e8400-e29b-41d4-a716-446655440003",
    "name": "John Doe",
    "username": "john",
    "role": "admin"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### GET /api/households/me

**Description**: Get current household details.

**Response** (200 OK):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "name": "123 Main Street",
  "code": "ABC123XY",
  "created_at": "2026-11-01T10:00:00Z",
  "member_count": 3,
  "created_by": "550e8400-e29b-41d4-a716-446655440003"
}
```

