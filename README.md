# Personal Finance Tracker — Backend (Node.js + Express + PostgreSQL + Redis)

This repository contains the backend API for the Personal Finance Tracker assignment.
It includes:

- JWT authentication
- Role-Based Access Control (RBAC) for `admin`, `user`, `read-only`
- Transaction CRUD with pagination, sorting, filtering, search
- Analytics endpoints (monthly totals, category breakdown, income vs expense)
- Redis caching (analytics 15m, categories 1h) with invalidation
- Rate limiting per endpoint group
- Security: Helmet, HPP, CORS, input validation (Zod), XSS sanitization, parameterized SQL

## Quick Start (Local)

1. Copy `.env.example` to `.env` and adjust values if needed.
2. Start Postgres and Redis (Docker is easiest):
   ```bash
   docker-compose up -d db redis
   ```
3. Initialize the database schema:
   ```bash
   npm install
   npm run db:setup
   ```
4. Start the API:
   ```bash
   npm run dev
   ```
5. Open Swagger docs: <http://localhost:4000/api/docs>

### Demo Users
Create users via `/api/auth/register` and set roles with `/api/users/{id}/role` (admin only).

## Folder Structure
```text
src/
  config/         # env, db (pg), redis, logger, rate limiters
  controllers/    # request/response handlers
  middleware/     # auth, rbac, validation, cache, errors
  models/         # SQL queries (parameterized)
  routes/         # endpoint wiring
  services/       # business logic + cache invalidation
  utils/          # jwt, password, pagination helpers
  docs/           # OpenAPI spec
scripts/
  init.sql        # schema & seed
```

## Security Notes
- SQL Injection is mitigated via parameterized queries (`$1, $2, ...`).
- XSS is mitigated by sanitizing string inputs and serving JSON only; Helmet sets safe headers.
- CORS is restricted via `CORS_ORIGIN` env var.

## Caching
- Categories list: cached for 1 hour under key `categories:list`.
- Analytics overview: cached per user for 15 minutes under key `analytics:user:{userId}`.
- Cache invalidation happens after category or transaction mutations.

## Rate Limits
- `/api/auth/*`: 5 per 15 minutes
- `/api/transactions/*`: 100 per hour
- `/api/analytics/*`: 50 per hour

## Example cURL

```bash
# Register
curl -X POST http://localhost:4000/api/auth/register -H "Content-Type: application/json"       -d '{"name":"Alice","email":"alice@example.com","password":"secret"}'

# Login
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login -H "Content-Type: application/json"       -d '{"email":"alice@example.com","password":"secret"}' | jq -r .token)

# List categories (authenticated)
curl -H "Authorization: Bearer $TOKEN" http://localhost:4000/api/categories

# Create a transaction
curl -X POST http://localhost:4000/api/transactions       -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json"       -d '{"type":"expense","amount":1200.50,"category_id":1,"occurred_on":"2025-01-10","description":"Groceries"}'

# Get analytics
curl -H "Authorization: Bearer $TOKEN" http://localhost:4000/api/analytics/overview
```
