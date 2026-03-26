# Zeerostock — Inventory Database API

NestJS + PostgreSQL + TypeORM

---

## Setup

```bash
cd backend && npm install
```

`.env`
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=yourpassword
DB_NAME=zeerostock
```

```bash
npm run start:dev   # http://localhost:4000
```

---

## API

| Method | Endpoint | Body |
|---|---|---|
| `POST` | `/supplier` | `{ name, city }` |
| `POST` | `/inventory` | `{ supplier_id, product_name, quantity, price }` |
| `GET` | `/inventory` | — grouped by supplier, sorted by total value |

### Validation
- `supplier_id` → must reference existing supplier (FK constraint)
- `quantity` → `≥ 0`
- `price` → `> 0`

---

## Schema

```sql
CREATE TABLE suppliers (
  id   SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  city VARCHAR(255) NOT NULL
);

CREATE TABLE inventory (
  id           SERIAL PRIMARY KEY,
  supplier_id  INTEGER NOT NULL REFERENCES suppliers(id),
  product_name VARCHAR(255) NOT NULL,
  quantity     INTEGER NOT NULL CHECK (quantity >= 0),
  price        DECIMAL(10,2) NOT NULL CHECK (price > 0)
);
```

**Relationship:** `suppliers` 1 → N `inventory` via `supplier_id` FK.

### Required Query — Grouped by supplier, sorted by total value

```sql
SELECT
  s.id, s.name, s.city,
  SUM(i.quantity * i.price) AS total_value
FROM suppliers s
JOIN inventory i ON i.supplier_id = s.id
GROUP BY s.id
ORDER BY total_value DESC;
```

---

## Why PostgreSQL over NoSQL

- Schema is **relational by nature** — supplier owns inventory items, FK enforces referential integrity at DB level
- `GROUP BY` + `SUM(quantity * price)` is trivial in SQL; equivalent MongoDB aggregation pipeline is verbose and slower without careful indexing
- `CHECK` constraints (`quantity >= 0`, `price > 0`) enforced at storage layer — no need for app-level guards
- ACID transactions matter for inventory (concurrent writes shouldn't corrupt stock counts)

---

## Optimization

**Add index on `inventory.supplier_id`:**

```sql
CREATE INDEX idx_inventory_supplier_id ON inventory(supplier_id);
```

The `GET /inventory` query does a `JOIN` on `supplier_id` — without this index it's a full table scan O(n). The index turns it into a B-tree lookup O(log n), which stays fast as inventory scales to millions of rows.