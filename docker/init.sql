-- =============================================
-- Inventory Control System - Database Schema
-- =============================================

CREATE TABLE IF NOT EXISTS products (
    id      BIGSERIAL PRIMARY KEY,
    name    VARCHAR(100) NOT NULL,
    value   NUMERIC(10,2) NOT NULL CHECK (value >= 0)
);

CREATE TABLE IF NOT EXISTS raw_materials (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    stock_quantity  NUMERIC(10,3) NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0)
);

CREATE TABLE IF NOT EXISTS product_raw_materials (
    id               BIGSERIAL PRIMARY KEY,
    product_id       BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    raw_material_id  BIGINT NOT NULL REFERENCES raw_materials(id) ON DELETE RESTRICT,
    required_qty     NUMERIC(10,3) NOT NULL CHECK (required_qty > 0),
    UNIQUE(product_id, raw_material_id)
);

-- =============================================
-- Sample data for testing
-- =============================================

INSERT INTO raw_materials (name, stock_quantity) VALUES
    ('Steel', 500),
    ('Plastic', 300),
    ('Rubber', 150),
    ('Aluminum', 200),
    ('Glass', 100);

INSERT INTO products (name, value) VALUES
    ('Widget A', 250.00),
    ('Widget B', 180.00),
    ('Gadget X', 420.00),
    ('Gadget Y', 95.00);

-- Gadget X (highest value): needs 30 Steel + 20 Plastic
INSERT INTO product_raw_materials (product_id, raw_material_id, required_qty) VALUES
    (3, 1, 30),
    (3, 2, 20);

-- Widget A: needs 20 Steel + 15 Rubber
INSERT INTO product_raw_materials (product_id, raw_material_id, required_qty) VALUES
    (1, 1, 20),
    (1, 3, 15);

-- Widget B: needs 25 Plastic + 10 Aluminum
INSERT INTO product_raw_materials (product_id, raw_material_id, required_qty) VALUES
    (2, 2, 25),
    (2, 4, 10);

-- Gadget Y (lowest value): needs 10 Steel
INSERT INTO product_raw_materials (product_id, raw_material_id, required_qty) VALUES
    (4, 1, 10);
