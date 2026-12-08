# Research: Electricity & Water Bill Calculator

**Phase**: 0 - Research & Discovery  
**Date**: 2026-12-08  
**Goal**: Resolve all NEEDS CLARIFICATION items and validate technical approach

---

## 1. Bill Calculation Algorithm & Rounding Strategy

### Question
Best practices for calculating and distributing bills fairly when roommates have different occupancy periods and consumption varies - especially how to handle rounding errors.

### Research

**Problem**: When splitting bills among roommates:
- Total consumption might be (Person A: 60%, Person B: 40%) 
- If bill is 1,000,000 VND: A gets 600,000, B gets 400,000 ✓
- But with 3+ people: 1,000,000 / 3 = 333,333.33... causing rounding issues

**Industry Practices**:
1. **Round-to-Nearest**: Each person gets (share × total) rounded to nearest. Issue: sum might not equal total.
2. **Pennies Problem / "Largest Remainder"**: 
   - Calculate all shares, round down
   - Distribute remaining amount to those with largest fractional parts
   - Guarantees total equals bill
   - Most common for utility splitting apps
3. **Fixed Precision**: Track to 2 decimal places (VND cents), adjust last person's amount

**Proration for Partial Months**:
- If roommate present 20/30 days: 20/30 of consumption counted
- Example: Base consumption 300 kWh, present 20 days → 300 × (20/30) = 200 kWh counted
- More fair than "present = full month" or "absent = zero"

### Decision
✅ **Use Largest Remainder Method** for fair distribution  
✅ **Apply day-based proration** for partial-month occupancy  
✅ **Store calculations** to 2 decimal places (VND), display rounded  
✅ **Keep audit trail** of original readings + calculated values for dispute resolution

**Implementation Note**: Backend calculates once and stores result; frontend reads pre-calculated values to avoid floating-point divergence.

---

## 2. Database: SQLite vs PostgreSQL for MVP

### Question
Which database is best for MVP: single-household SQLite (simpler, faster to deploy) or PostgreSQL (more scalable, easier to migrate later)?

### Research

**SQLite Advantages**:
- No separate server needed - file-based, runs in Node.js process
- Deployment: Just copy database file
- Perfect for single household (5-15 users)
- File backup is trivial (copy .db file)
- Zero DevOps complexity

**SQLite Limitations**:
- Limited concurrent writes (acceptable for <50 users)
- No built-in user management (acceptable for single org)
- Single file limits around 140TB (not a concern here)
- If multi-tenant later, would need migration

**PostgreSQL Advantages**:
- Multi-tenant ready
- Better concurrency
- More advanced features (JSON columns, arrays)
- Industry standard

**PostgreSQL Limitations**:
- Requires separate server/hosting
- More complex local development setup
- Overkill for single household

**Verdict for MVP**: SQLite is perfect - exactly matches scope. If the app needs to scale to multiple households/landlords later, migrate to PostgreSQL then.

### Decision
✅ **Use SQLite for MVP**  
✅ **Design schema to be PostgreSQL-compatible** (standard SQL, explicit typing)  
✅ **Plan migration path**: Schema can be exported to PostgreSQL with minimal changes  
✅ **Deployment**: SQLite file checked into git for quick setup (acceptable for MVP; can add proper DB migration later)

---

## 3. Authentication Approach for Household

### Question
What's the simplest secure approach for a small household to access the app without complex user management infrastructure?

### Research

**Options Evaluated**:

**A) Shared PIN/Password (Simplest)**
- Single password for whole household
- Pro: Dead simple, 1 credential to share
- Con: Can't track who entered reading; no individual privacy
- Security: Okay for private household

**B) Individual Credentials + Shared Database**
- Each roommate has username/password
- Track who entered each reading
- Pro: Accountability, can see "John entered this reading"
- Con: Slightly more setup (users need to remember password)
- Security: Better, can lock out bad actors

**C) Invite Codes**
- Admin generates one-time codes, gives to new roommates
- Roommates use code to create account
- Pro: No pre-sharing of credentials
- Con: Extra step in onboarding

**D) OAuth (Google/GitHub login)**
- Pro: Users already have accounts
- Con: Overkill for household app, requires external service
- Security: Overkill

### Decision
✅ **Use Option B: Individual Credentials with shared database**  
✅ **Simple password hashing**: bcryptjs (10 rounds, good balance of security/speed)  
✅ **Session management**: JWT tokens (stateless, easy to scale later)  
✅ **Features**:
- Household admin can create user accounts
- Each room-mate has individual login
- System tracks "created by" (who entered this reading)
- Simple password reset (email or question-based for MVP)

**Implementation**:
- Households identified by unique ID (UUID or household code)
- One admin account (the person setting up)
- Admin creates other user accounts with temporary passwords
- Each user changes password on first login

---

## 4. Frontend Framework: React Confirmation & Alternatives

### Question
Confirm React is best choice or evaluate alternatives (Vue, Svelte, plain HTML+JS)?

### Research

**React**:
- Pro: Large ecosystem, easy to find developers, great for forms/state management, component reusability
- Con: Slight overhead for simple app, need build tooling
- Learning curve: Medium for beginners
- Perfect for: Dynamic bill calculations UI, real-time form feedback

**Vue**:
- Pro: Simpler syntax than React, good form handling, smaller bundle
- Con: Smaller ecosystem than React, harder to find developers in Vietnam
- Learning curve: Easier than React
- Perfect for: Simpler apps

**Svelte**:
- Pro: Most performant, shortest code, compiles away framework
- Con: Smaller ecosystem, fewer libraries/components
- Learning curve: Medium
- Perfect for: Performance-critical apps

**Plain HTML+JS (Vanilla)**:
- Pro: No build step, works everywhere
- Con: State management gets messy fast, bill calculations become spaghetti code
- Not recommended for this complexity

### Decision
✅ **Confirm React** - justified because:
- Bill calculations need complex state management (reading history, rosters, calculations)
- Multiple interconnected components (meters → consumption → bills → payments)
- Component reusability helps with forms and summaries
- Larger community = easier to find help later
- Standard choice for Vietnamese dev market

✅ **Build tool**: Vite (faster than Create React App, modern tooling)  
✅ **UI Library**: None for MVP (use vanilla CSS/HTML), can add MUI or Tailwind later if needed  
✅ **State management**: React hooks + Context API (sufficient for single household scope)

---

## 5. Additional Clarifications: Payments, Adjustments, Multi-Unit Support

### Question (from Spec FR-012)
Should system handle late payments, discounts, or adjustments?

### Decision
❌ **Out of scope for MVP**
- MVP focuses on P1 stories: input readings, calculate bills, track payment status (yes/no only)
- Late fees, discounts, adjustments can be added in Phase 2
- Reasoning: First get core calculation right, then add financial features
- Workaround for MVP: House admin can manually adjust amounts if needed (via edit existing bill)

---

### Question (from Spec FR-013)
Should system support multiple units (apartments) in same house?

### Decision
❌ **Out of scope for MVP**
- Each household gets one meter set (one electricity, one water)
- If house has 2 apartments: deploy app twice (separate databases/URLs)
- Future: Multi-unit support can be added when needed
- Reasoning: Adds complexity to scope (separate meters, consumption per unit)
- MVP: Focus on simple case first (one meter → all roommates)

---

## 6. Development Environment & Tooling

### Framework Decisions
| Component | Choice | Why |
|-----------|--------|-----|
| Backend Runtime | Node.js 18+ | Modern, async, easy to debug |
| Backend Framework | Express.js | Minimal, well-known, perfect for simple REST API |
| Backend Testing | Jest + Supertest | Industry standard, great for both unit and API tests |
| Frontend Build | Vite | Faster than CRA, modern ES modules |
| Frontend Testing | Jest + React Testing Library | Standard React testing approach |
| Database | SQLite (dev), PostgreSQL (future) | Simple start, clear migration path |
| Linting | ESLint | Catch bugs early |
| Environment | Docker (optional) | Optional for consistency, not required for MVP |

---

## 7. Security Considerations

### For MVP
- ✅ Input validation on all endpoints (meter readings, roommate dates must be valid)
- ✅ Password hashing with bcrypt
- ✅ HTTPS required (use in production)
- ✅ SQL injection prevention (parameterized queries)
- ✅ Rate limiting on auth endpoints (prevent brute force)
- ✅ CORS configured for frontend origin only

### Not required for MVP
- ❌ Two-factor authentication
- ❌ Audit logging (can add if disputes arise)
- ❌ Encryption at rest (single household, local deployment)

---

## 8. Deployment Strategy

### MVP Deployment
- **Hosting Option 1 (Simplest)**: Render.com or Railway.app
  - Free tier might work for household scale
  - SQLite file stored on filesystem
  - Automated git-to-deploy

- **Hosting Option 2 (Self-hosted)**: Home server or cheap VPS
  - Full control
  - SQLite backed up locally
  - Cost: $3-10/month for VPS

- **Local/Private Network**: Deploy to home network
  - Access only from home WiFi
  - Most private
  - Single point of failure (home internet)

### Decision
✅ **Recommend**: Start with local development, then deploy to Render.com or Railway (easiest path to production)

---

## Summary of Decisions

| Item | Decision | Confidence |
|------|----------|-----------|
| Bill calculation | Largest Remainder Method + day-based proration | High |
| Database | SQLite MVP → PostgreSQL later | High |
| Authentication | Individual creds with household ID | High |
| Frontend | React + Vite | High |
| Backend | Node.js + Express | High |
| Late payments/discounts | Out of scope for MVP | High |
| Multi-unit support | Out of scope for MVP | High |
| Deployment | Render/Railway or home VPS | Medium (can decide later) |

---

## Next Phase: Phase 1 Design

Ready to proceed with:
1. ✅ Data model with validation rules
2. ✅ API contracts (endpoint specifications)
3. ✅ Quickstart verification guide

No blockers identified. All NEEDS CLARIFICATION items resolved.
