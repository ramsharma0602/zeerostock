# Zeerostock — Inventory Search

A surplus inventory search feature built with **NestJS (backend)** and **Next.js (frontend)**.

---

## 📁 Project Structure

```
zeerostock/
├── backend/    # NestJS API (port 4000)
└── frontend/   # Next.js UI (port 3000)
```

---

##  Getting Started

### Backend

```bash
cd backend
npm install
npm run start:dev
```

API runs at: `http://localhost:4000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

 UI runs at: `http://localhost:3000`

---

##  API Endpoints

### `GET /search`

| Param | Type | Description |
|---|---|---|
| `q` | string | Product name (partial, case-insensitive) |
| `category` | string | Exact category match |
| `minPrice` | number | Minimum price |
| `maxPrice` | number | Maximum price |

#### Example Requests

```
GET /search                                              → all items
GET /search?q=steel                                      → name match
GET /search?category=Machinery                           → by category
GET /search?minPrice=100&maxPrice=500                    → price range
GET /search?q=pipe&category=Construction&minPrice=10     → combined
```

###  `GET /categories`

Returns all unique inventory categories.

---

## Search Logic

- **No filters** → returns all inventory items
- **`q`** → case-insensitive partial match on product name
- **`category`** → case-insensitive exact match
- **`minPrice` / `maxPrice`** → numeric range filter
- All filters combined using **AND** logic

###  Edge Cases Handled

- Empty `q` → treated as no filter, returns all
- `minPrice > maxPrice` → `400 Bad Request`
- Non-numeric price → `400 Bad Request`
- No matches → returns empty array with `"No results found"` state

---

##  Performance Improvement for Large Datasets

###  Current Approach

- Data stored as an **in-memory array**
- Every request loops through **all records**
- Time complexity: **O(n)** — slower as data grows

### Solution: Elasticsearch

Integrate **Elasticsearch** to replace in-memory scanning with indexed lookups.

| Feature | Benefit |
|---|---|
| Inverted index on `name` | Instant partial text search |
| Filterable fields (`category`, `price`) | Skip full scans |
| Built-in pagination | Efficient large result sets |
| Query complexity | O(n) → **O(log n)** |

**Example Query**

```json
{
  "bool": {
    "must": [{ "match": { "name": "steel" } }],
    "filter": [
      { "terms": { "category": ["Construction"] } },
      { "range": { "price": { "gte": 100, "lte": 500 } } }
    ]
  }
}
```

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Backend | NestJS + TypeScript |
| Frontend | Next.js 14 + TypeScript |
| Data | Static in-memory JSON |
| Search (future) | Elasticsearch |
| Styling | CSS Modules |

---

## 🎯 Key Features

- ✔ Case-insensitive partial name search
- ✔ Category & price range filters
- ✔ Combined multi-filter support
- ✔ Debounced real-time search UI
- ✔ "No results found" empty state
- ✔ Full edge case validation