# CRM Backend API

Production-ready Node.js + Express backend for a CRM system with MongoDB, JWT auth, validation, RBAC, caching, and advanced search workflows.

> For overall project architecture and frontend context, see the [root README](../README.md).

## Feature Highlights

- JWT-based authentication with access + refresh token flow
- Role-based authorization (`admin`, `manager`, `sales_rep`)
- Leads module with filtering, sorting, pagination, and text search
- Aggregation pipeline optimized with `$facet` for single-round-trip list + count
- Search module with:
  - global search
  - saved searches
  - search history
  - bulk update / bulk delete
  - CSV/JSON export
- Redis-backed caching with safe fallback when Redis is unavailable
- Request-scoped tracing via `X-Request-ID`
- Security middleware (`helmet`, `cors`, `express-mongo-sanitize`)
- Consistent API response and centralized error handling

## Tech Stack

- Node.js (ES modules)
- Express.js
- MongoDB + Mongoose
- Redis + ioredis
- Zod (request validation)
- Pino (structured logging)
- Nodemon + ESLint

## Prerequisites

- Node.js `>=18.0.0`
- npm `>=9.0.0`
- MongoDB (local or Atlas)
- Redis (optional but recommended for caching)

## Installation

```bash
npm install
cp .env.example .env
```

Update `.env` values for your environment.

## Environment Variables

| Variable | Default | Required | Description |
|---|---|---|---|
| `NODE_ENV` | `development` | No | App environment |
| `PORT` | `5000` | No | API port |
| `MONGODB_URI` | `mongodb://localhost:27017/crm` | Yes | MongoDB connection string |
| `REDIS_URL` | `redis://127.0.0.1:6379` | No | Redis connection URL |
| `JWT_SECRET` | - | Yes | JWT signing secret |
| `JWT_EXPIRE` | `7d` | No | Access token expiry |
| `REDIS_TTL` | `3600` | No | General cache TTL (seconds) |
| `LOG_LEVEL` | `info` | No | Pino log level |
| `CORS_ORIGIN` | `http://localhost:3000` | No | Allowed frontend origin |

## Run the Backend

```bash
npm run dev
```

Production mode:

```bash
npm start
```

Health checks:

- `GET /health`
- `GET /`

## Docker Compose (MongoDB + Redis)

Bring up local infrastructure:

```bash
docker compose up -d
```

Services started from `docker-compose.yml`:

- MongoDB on `localhost:27017`
- Redis on `localhost:6379`

## NPM Scripts

- `npm run dev` - Start with nodemon
- `npm start` - Start server
- `npm run seed` - Seed users + leads demo data
- `npm run lint` - Lint `src/`
- `npm run lint:fix` - Lint and auto-fix
- `npm test` - Placeholder script (currently not implemented)

## Authentication and RBAC

Send JWT access token in headers:

```http
Authorization: Bearer <accessToken>
```

Role permissions implemented:

- `admin`:
  - delete users
  - change user roles
  - delete leads
  - bulk lead operations
- `manager`:
  - delete leads
  - bulk lead operations
- `sales_rep`:
  - standard authenticated user actions

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh-token`

### Leads

- `GET /api/leads`
- `POST /api/leads`
- `PUT /api/leads/:id`
- `DELETE /api/leads/:id` (`admin`, `manager`)

### Users

- `GET /api/users`
- `GET /api/users/:id`
- `PUT /api/users/:id`
- `DELETE /api/users/:id` (`admin`)
- `PATCH /api/users/:id/role` (`admin`)

### Search

- `GET /api/search?q=<text>&limit=<n>`
- `POST /api/search/saved`
- `GET /api/search/saved`
- `DELETE /api/search/saved/:id`
- `GET /api/search/history`
- `PATCH /api/search/bulk-update` (`admin`, `manager`)
- `POST /api/search/bulk-delete` (`admin`, `manager`)
- `GET /api/search/export?format=csv|json&filters=<json-string>`

## Leads Query Parameters (`GET /api/leads`)

- `page` (default `1`)
- `limit` (default `25`, max `100`)
- `sortBy`: `name | email | company | status | createdAt`
- `sortOrder`: `asc | desc`
- `status`: `New | Contacted | Qualified | Lost | Won`
- `owner`: user id
- `search`: text query

## Response Format

Successful responses follow:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Success",
  "data": {},
  "timestamp": "2026-05-19T00:00:00.000Z"
}
```

Error responses follow:

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation Error",
  "errorCode": "VALIDATION_ERROR",
  "requestId": "uuid"
}
```

## Caching and Rate Limiting

Caching:

- Leads list cache TTL: `30s`
- Global search cache TTL: `60s`
- Lead create/update/delete and bulk ops invalidate leads list cache
- If Redis is down, API continues without cache

Rate limiters:

- API limiter: `120 requests / minute`
- Auth limiter: `10 requests / 15 minutes` (keyed by email/IP)
- Strict limiter utility available: `5 requests / 15 minutes`

## Seed Data

Run:

```bash
npm run seed
```

Seed script behavior:

- Clears existing users and leads
- Creates admin user
- Creates 5 sales reps
- Generates 15,000 sample leads in batches

Default seed login:

- `admin@crm.com / Password@123`

## Project Structure

```text
backend/src/
|- app.js
|- index.js
|- config/
|  |- db.js
|  |- env.js
|  |- redis.js
|- middleware/
|  |- auth.js
|  |- errorHandler.js
|  |- rateLimiter.js
|  |- rbac.js
|  |- validate.js
|- modules/
|  |- auth/
|  |- leads/
|  |- search/
|  |- users/
|- scripts/
|  |- seed.js
|- utils/
   |- ApiError.js
   |- ApiResponse.js
   |- logger.js
```

## Troubleshooting

- MongoDB connection errors:
  - verify `MONGODB_URI`
  - verify Atlas IP whitelist/network
- Redis not available warning:
  - app still runs, but cache features are disabled
- `Missing required environment variables` on startup:
  - set `MONGODB_URI` and `JWT_SECRET` in `.env`

## License

ISC
