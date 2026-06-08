# Solution Overview

## Backend

### Non-blocking I/O
File access uses `fs.promises` (`readFile` / `writeFile`) in `helpers/itemStore.js`. Route handlers are `async` and wrapped with `asyncHandler`, so the event loop is never blocked by synchronous disk I/O.

### Project structure
```
backend/src/
├── app.js              # Express app (exported for tests)
├── index.js            # Server entry point only
├── routes/             # items, stats
├── helpers/            # itemStore, items (pagination/search), stats
├── middleware/         # errorHandler, logger
├── errors/             # BadRequest, NotFound, InternalError
├── constants/
└── tests/              # Jest + Supertest
```

### In-memory caching

**Items (`itemStore.js`)** — After the first async load, parsed JSON is kept in memory. Subsequent reads return the cache. `writeItems` updates memory and disk together, so POST/PUT flows stay consistent without re-reading the file on every request.

**Stats (`helpers/stats.js`)** — `GET /api/stats` does not recompute on every request. Stats are derived once per in-memory items snapshot and reused until the items array reference changes (i.e. after a reload or write).

#### Redis vs in-memory

The `.env` file includes Redis placeholders (`REDIS_HOST`, `REDIS_PORT`, etc.) for a production-style setup. **Redis was not wired in** for this take-home because:

- The app is a **single Node process** with a small JSON dataset — in-process cache is fast and simple.
- Stats are tied to the same in-memory items array; invalidation is a reference check, with no cross-service sync needed.
- **No extra infrastructure** (Redis server, connection handling, serialization, TTL logic) for a local demo.
- Writes already update the in-memory store immediately, so cache consistency is straightforward.


### Pagination & search
`GET /api/items` accepts `page`, `limit` (default 10, max 100), and `q`. Returns `{ items, total, page, limit, totalPages }`. Filtering and pagination live in `helpers/items.js`.

### Error handling & validation
Custom errors (`errors/api-errors.js`) return `{ code, message }` with appropriate HTTP status. POST validates required fields (`name`, `category`, `price`) and numeric price > 0 inline in the items route.

### Testing
Jest + Supertest in `tests/items.test.js` cover list pagination, search, GET by id (200 / 404 / 400), and POST (201 / validation errors). Tests use a temp file via `setDataPath` and import `app` (not `index.js`) to avoid port conflicts.

---

## Frontend

### Project structure
```
frontend/src/
├── services/       # items.js, stats.js — API calls
├── hooks/          # useItemsList, useDebouncedValue, useItemStats
├── components/     # Navbar, ItemRow, ItemsSkeleton, AddItemForm
├── pages/
│   ├── App.js
│   ├── items/      # list page
│   ├── item-detail/
│   └── add-item/
└── utils/          # formatPrice
```

### Memory leak fix
`useItemsList`, `ItemDetail`, and related hooks use an `active` flag in `useEffect` cleanup. If the component unmounts before `fetch` resolves, state is not updated.

### Pagination & search
Server-driven pagination and search (`page`, `limit`, `q`) via `services/items.js` and `useItemsList`. Search is debounced (300 ms) with `useDebouncedValue`; page resets when the query changes.

### UI/UX
- **Navbar** with routes for list and add-item
- **Items page** — search with clear button, total count + average price stats, skeleton loading, error card with retry, empty state, paginated table-style list
- **Add item** — separate page with form validation and redirect to list on success
- **Item detail** — name, category, formatted price, back link

The dev server proxies `/api` to `http://localhost:3001` (`proxy` in `frontend/package.json`). Backend must run on port **3001** (see `backend/.env`).

---

## Running

```bash
# Terminal 1 — backend (port 3001)
cd backend && npm install && npm start

# Terminal 2 — frontend (port 3000, proxies /api → 3001)
cd frontend && npm install && npm start

# Backend tests
cd backend && npm test
```
