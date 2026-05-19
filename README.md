# CRM Leads Management & Global Search System

A full-stack MERN application for managing leads with performance-optimized server-side operations, global search, and role-based access control.

> **Live Demo Credentials:** `admin@crm.com` / `Password@123`

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Setup Instructions](#setup-instructions)
- [Performance Optimizations](#performance-optimizations)
- [Architecture Decisions](#architecture-decisions)
- [API Documentation](#api-documentation)
- [Assumptions](#assumptions)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (React)                  │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────┐  │
│  │ TanStack  │  │ TanStack  │  │    Zustand        │  │
│  │  Table    │  │  Query    │  │  (Auth State)     │  │
│  │ (Server-  │  │ (Cache +  │  │                   │  │
│  │  side)    │  │  Dedup)   │  │                   │  │
│  └──────────┘  └──────────┘  └───────────────────┘  │
│         │              │                             │
│         └──────────────┘                             │
│                  │ Axios + JWT Interceptor            │
└──────────────────┼───────────────────────────────────┘
                   │ HTTP (Vite proxy :3000 → :5000)
┌──────────────────┼───────────────────────────────────┐
│                  ▼   Backend (Express)               │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────┐  │
│  │  Helmet   │  │   Zod    │  │  Rate Limiter     │  │
│  │  CORS     │  │ Validate │  │  (per-user/IP)    │  │
│  │  Sanitize │  │          │  │                   │  │
│  └──────────┘  └──────────┘  └───────────────────┘  │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────┐  │
│  │   JWT     │  │   RBAC   │  │  Pino Logger      │  │
│  │   Auth    │  │ Authorize│  │  (Structured)     │  │
│  └──────────┘  └──────────┘  └───────────────────┘  │
│         │              │              │              │
│  ┌──────┴──────────────┴──────────────┴───────────┐  │
│  │         Module-based Service Layer             │  │
│  │   Auth │ Leads │ Search │ Users                │  │
│  └────────┴───────┴────────┴──────────────────────┘  │
│                  │                                   │
└──────────────────┼───────────────────────────────────┘
          ┌────────┼────────┐
          ▼                 ▼
   ┌──────────┐      ┌──────────┐
   │ MongoDB  │      │  Redis   │
   │ (Atlas)  │      │ (Cache)  │
   │ Indexes  │      │ TTL 30s  │
   │ $facet   │      │ Optional │
   └──────────┘      └──────────┘
```

---

## Tech Stack

### Backend
| Layer | Technology | Justification |
|-------|-----------|---------------|
| Runtime | Node.js 20+ | LTS with native ES module support |
| Framework | Express 4 | Industry standard, mature middleware ecosystem |
| Database | MongoDB 7 + Mongoose 8 | Document model maps naturally to CRM entities; aggregation pipeline enables complex queries in single round-trip |
| Caching | Redis (ioredis) | Sub-millisecond reads; graceful degradation when unavailable |
| Validation | Zod | Runtime type safety with automatic coercion; composable schemas |
| Auth | JWT (jsonwebtoken + bcrypt) | Stateless authentication; refresh token support |
| Security | helmet, cors, express-mongo-sanitize | OWASP baseline; NoSQL injection prevention |
| Logging | Pino | Fastest Node.js JSON logger; structured output |
| Rate Limiting | express-rate-limit | Per-user/IP/email throttling |

### Frontend
| Layer | Technology | Justification |
|-------|-----------|---------------|
| Build | Vite 5 | Sub-second HMR; optimized chunking |
| UI | React 18 | Assignment requirement |
| Data Grid | TanStack Table v8 | Headless — full control over server-side operations; zero opinion on rendering |
| Server State | TanStack Query v5 | Deduplication, stale-while-revalidate, `keepPreviousData` for zero-flicker pagination |
| Client State | Zustand | Minimal store for auth only; server state lives in TanStack Query |
| Styling | Tailwind CSS 4 | Utility-first; zero unused CSS in production |
| Notifications | Sonner | Lightweight toast library |
| Icons | Lucide React | Tree-shakeable, consistent icon set |

---

## Setup Instructions

### Prerequisites
- Node.js >= 18
- npm >= 9
- MongoDB (local or [MongoDB Atlas](https://cloud.mongodb.com) — free tier works)
- Redis (optional — app works without it, caching is gracefully disabled)

### Option 1: Quick Start (recommended)

```bash
# 1. Clone the repository
git clone https://github.com/raj33720/crm.git
cd crm

# 2. Setup backend
cd backend
cp .env.example .env        # Edit .env with your MongoDB URI
npm install
npm run seed                 # Seeds 15,000 leads + admin user

# 3. Start backend (Terminal 1)
npm run dev                  # Runs on http://localhost:5000

# 4. Setup frontend (Terminal 2)
cd ../frontend
npm install
npm run dev                  # Runs on http://localhost:3000

# 5. Open http://localhost:3000
# Login: admin@crm.com / Password@123
```

### Option 2: Docker (MongoDB + Redis only)

```bash
cd backend
docker-compose up -d         # Starts MongoDB + Redis
npm install
npm run seed
npm run dev
```

### Environment Variables

Create `backend/.env`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/crm    # or your Atlas URI
REDIS_URL=redis://127.0.0.1:6379            # optional
JWT_SECRET=your_secret_key_min_32_chars
JWT_EXPIRE=7d
CORS_ORIGIN=http://localhost:3000
LOG_LEVEL=info
```

---

## Performance Optimizations

### Backend Optimizations

#### 1. MongoDB `$facet` Aggregation (Single Round-Trip)
Most implementations make two database calls: one for count, one for data. This app uses `$facet` to execute both in a **single aggregation pipeline**:

```js
pipeline.push({
  $facet: {
    metadata: [{ $count: 'totalCount' }],     // Count
    data: [{ $sort }, { $skip }, { $limit }],  // Paginated data
  },
});
```
**Impact:** 50% reduction in database round-trips for every paginated request.

#### 2. Compound Indexes for Query Patterns
Indexes are designed to match the actual query patterns, not just individual fields:
```js
leadSchema.index({ status: 1, owner: 1, createdAt: -1 });  // Filter + sort
leadSchema.index({ name: 'text', email: 'text', company: 'text' }, {
  weights: { name: 10, email: 5, company: 3 }  // Weighted relevance
});
```
**Impact:** All queries use index scans instead of collection scans. Verified with `explain("executionStats")`.

#### 3. Weighted Text Search
Text search results are ranked by relevance, not insertion order. Name matches rank 10x higher than company matches.

#### 4. Redis Caching with Short TTL
- List queries: 30s TTL (matches frontend staleTime)
- Search queries: 60s TTL
- Cache invalidation on create/update/delete
- **Graceful degradation**: App works without Redis; caching is silently skipped.

#### 5. `.lean()` for Read-Only Queries
Search results use `.lean()` which returns plain objects instead of Mongoose documents — **3-5x faster** for read operations.

#### 6. Connection Pooling
`maxPoolSize: 10, minPoolSize: 2` — handles concurrent requests without connection overhead.

#### 7. Deterministic Cache Keys
Cache keys are built from sorted parameters, not `JSON.stringify`, preventing cache misses from key ordering differences.

### Frontend Optimizations

#### 1. Server-Side Everything
All pagination, sorting, filtering, and search are handled server-side. The frontend never loads the full dataset.

#### 2. Debounced Search (400ms grid / 300ms global)
Reduces API calls by ~80% during typing. Only fires after user stops typing.

#### 3. `keepPreviousData` (Zero-Flicker Pagination)
When navigating pages, old data stays visible until new data arrives — no layout shift, no loading flash.

#### 4. Code Splitting (React.lazy)
Every page is a separate chunk. Build output:
```
LoginPage     →   3.65 KB
RegisterPage  →   5.34 KB
DashboardPage →   3.13 KB
LeadsPage     →  63.72 KB  (includes TanStack Table)
NotFoundPage  →   1.46 KB
```

#### 5. Memoized Query Parameters
`useMemo` on query params prevents TanStack Query from re-fetching when parameters haven't actually changed.

#### 6. Stable Callbacks
`useCallback` on event handlers + `memo` on child components prevents cascading re-renders.

#### 7. Skeleton Loading
Animated skeleton rows provide better perceived performance than spinners — users see the layout before data loads.

#### 8. TanStack Query Cache
- `staleTime: 30s` — identical requests within 30s return cached data
- `gcTime: 5min` — cache persists for back-navigation
- Query key granularity ensures only affected queries refetch after mutations

---

## Architecture Decisions

### Why Module-Based Structure (not MVC)?
```
modules/
  leads/
    leads.model.js
    leads.service.js
    leads.controller.js
    leads.routes.js
    leads.validation.js
    leads.aggregation.js
```
Each feature is self-contained. Adding a new module (contacts, companies) requires zero changes to existing code. Contrast with MVC where a single feature is scattered across `/models`, `/controllers`, `/routes`.

### Why Aggregation Pipeline (not Mongoose `.find()`)?
- `$facet` enables count + data in one query
- `$lookup` replaces `.populate()` with control over projected fields
- `$text` with `$meta: 'textScore'` enables relevance ranking
- Pipeline stages are composable and testable

### Why TanStack Table (not AG Grid / MUI DataGrid)?
- **Headless**: Zero opinion on rendering — full Tailwind control
- **Server-side native**: `manualPagination`, `manualSorting` are first-class
- **No bundle bloat**: Only imports what's used (~15KB vs 200KB+ for AG Grid)

### Why Zustand (not Redux / Context)?
Auth state is the only global state. Server data lives in TanStack Query. Zustand is 1KB, has zero boilerplate, and includes `persist` middleware for localStorage.

### Why `$text` Search (not Atlas Search / Elasticsearch)?
- Zero infrastructure cost (built into MongoDB)
- Sufficient for 10-50K records
- Weighted scoring with `name: 10, email: 5, company: 3`
- For 1M+ records, would migrate to Atlas Search or Elasticsearch

### Why Redis is Optional?
The app runs correctly without Redis — caching operations are wrapped in a safe proxy that returns `null` on failure. This prevents deployment friction while still providing caching benefits when available.

---

## API Documentation

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login (returns JWT) |
| POST | `/api/auth/refresh-token` | Refresh access token |

### Leads (requires JWT)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/leads?page=1&limit=25&sortBy=createdAt&sortOrder=desc&status=New&owner=id&search=query` | List leads (paginated, filtered, sorted) |
| POST | `/api/leads` | Create lead |
| PUT | `/api/leads/:id` | Update lead |
| DELETE | `/api/leads/:id` | Delete lead (admin/manager only) |

### Search (requires JWT)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/search?q=query&limit=15` | Global search across leads |
| POST | `/api/search/saved` | Save a search |
| GET | `/api/search/saved` | List saved searches |
| GET | `/api/search/history` | Search history |
| PATCH | `/api/search/bulk-update` | Bulk update leads (admin/manager) |
| POST | `/api/search/bulk-delete` | Bulk delete leads (admin/manager) |
| GET | `/api/search/export?format=csv` | Export leads |

### Users (requires JWT)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List all users |
| GET | `/api/users/:id` | Get user profile |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Soft delete (admin only) |
| PATCH | `/api/users/:id/role` | Change role (admin only) |

---

## Assumptions

1. **Dataset size**: 10K-50K leads. For 1M+, would add Atlas Search, cursor-based pagination, and virtual scrolling.
2. **Single tenant**: No multi-tenancy. All users share the same leads pool.
3. **Redis optional**: Deployment environments may not have Redis. The app gracefully degrades.
4. **Text search sufficient**: MongoDB `$text` search handles the scale. Would add fuzzy matching (Atlas Search) for production.
5. **Soft delete for users**: Users are deactivated (`isActive: false`) not deleted, preserving lead ownership history.
6. **Owner is a User reference**: Lead owners must be registered users, not arbitrary text.
7. **No file uploads**: Lead data is text-only; no attachment support.
8. **Browser support**: Modern browsers (Chrome 90+, Firefox 90+, Safari 15+, Edge 90+).

---

## Project Structure

```
crm/
├── backend/
│   ├── src/
│   │   ├── config/          # DB, Redis, env configuration
│   │   ├── middleware/      # Auth, RBAC, validation, error handling, rate limiting
│   │   ├── modules/
│   │   │   ├── auth/        # Login, register, refresh token
│   │   │   ├── leads/       # CRUD + aggregation pipeline
│   │   │   ├── search/      # Global search, saved searches, bulk ops, export
│   │   │   └── users/       # User management, roles
│   │   ├── scripts/         # Database seeding (15K records)
│   │   ├── utils/           # ApiError, ApiResponse, Logger
│   │   ├── app.js           # Express middleware stack
│   │   └── index.js         # Bootstrap + graceful shutdown
│   ├── docker-compose.yml
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance + JWT interceptor
│   │   ├── components/
│   │   │   ├── DataGrid/    # Table, columns, filters, pagination, CRUD modal
│   │   │   ├── GlobalSearch/# Cmd+K search with debounce
│   │   │   ├── Layout/      # Header, Sidebar, AppLayout
│   │   │   └── ui/          # Modal, ConfirmDialog (reusable)
│   │   ├── hooks/           # useDebounce, useLeads, useGlobalSearch, useOwners
│   │   ├── pages/           # Login, Register, Dashboard, Leads, 404
│   │   ├── store/           # Zustand auth store (persisted)
│   │   ├── App.jsx          # Routes, ErrorBoundary, Toaster
│   │   └── main.jsx
│   ├── vite.config.js       # Tailwind + API proxy
│   └── package.json
│
└── README.md                # This file
```
