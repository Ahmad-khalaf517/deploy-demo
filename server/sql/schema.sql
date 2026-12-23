CREATE TABLE IF NOT EXISTS products (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  price       NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  category    TEXT NOT NULL DEFAULT 'home',
  stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed data, only when the table is empty (safe to run twice)
INSERT INTO products (name, price, category, stock)
SELECT * FROM (VALUES
  ('Notebook',   4.00, 'stationery', 30),
  ('Pen',        2.00, 'stationery',  0),
  ('Mug',        9.00, 'home',       12),
  ('Desk lamp', 22.00, 'home',        5),
  ('Headphones', 59.00, 'audio',      8)
) AS v(name, price, category, stock)
WHERE NOT EXISTS (SELECT 1 FROM products);
