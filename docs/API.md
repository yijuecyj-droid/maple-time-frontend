# API.md — Backend contract

The backend is **finished and tested**. These endpoints exist exactly as built
in the backend repo's Phase 5. The frontend codes against this contract via the
`ApiClient` interface — components never fetch directly.

Base URL: required at build/start time through the `VITE_API_BASE` environment
variable. The frontend has no hard-coded fallback.

All bodies are JSON. Errors: `400` (validation), `404` (not found) with
`{ "error": string }`.

## Users

### POST /users
Create a user.
```json
// request
{ "displayName": "Kevin", "role": "both" }   // role optional: buyer|seller|both
// 200 response
{ "id": "u_...", "displayName": "Kevin", "role": "both", "kycVerified": false, "createdAt": 1700000000000 }
```

### GET /users/:id
```json
{ "id": "u_...", "displayName": "Kevin", "role": "both", "kycVerified": false, "createdAt": 1700000000000 }
```

## Listings

### POST /listings
```json
// request
{ "sellerId": "u_...", "title": "Logo 咨询 30 分钟", "category": "design", "priceGmv": 80 }
// 200
{ "id": "l_...", "sellerId": "u_...", "title": "...", "category": "design", "priceGmv": 80, "active": true, "createdAt": 1700000000000 }
```
Categories: `design | education | companionship | home | consulting | other`.

### GET /listings
Marketplace feed — active listings from **every** seller, newest first (max 100).
Returns `Listing[]`. The buyer's Browse page uses this.

### GET /listings/:id
Returns the listing (shape above).

### GET /sellers/:id/listings
Returns `Listing[]` for that seller.

## Orders

### POST /orders
```json
// request
{ "listingId": "l_...", "buyerId": "u_..." }
// 200 — gmv snapshots the listing price
{ "id": "o_...", "listingId": "l_...", "sellerId": "u_...", "buyerId": "u_...", "gmv": 80,
  "status": "created", "isRepeatBuyer": false, "createdAt": 1700000000000 }
```

### POST /orders/:id/complete
Moves `created → completed`, sets `completedAt`. Returns the updated order.

### POST /orders/:id/rate
```json
// request
{ "rating": 5 }   // 1..5, only on completed orders
```
Returns the updated order.

## Leveling

### GET /users/:id/level
```json
{ "level": 0, "name": "新手", "segment": 2, "totalExp": 255, "toNextLevel": 245 }
```

> Note: EXP settles after the backend's hold period; a freshly completed order
> may not show EXP immediately. The frontend should display level info as
> returned and never compute EXP itself.

## Health

### GET /health
`{ "status": "ok" }` — used by Render's health check.
