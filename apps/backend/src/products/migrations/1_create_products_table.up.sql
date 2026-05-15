-- Migration: 1_create_products_table
-- Service: products
-- Created at: 2026-05-15T15:08:07.266Z
-- Template: create-table

CREATE TABLE IF NOT EXISTS products (
  id          SERIAL PRIMARY KEY,
  -- TODO: Add your columns here
  created_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  deleted_at  TIMESTAMP WITH TIME ZONE
);

-- TODO: Add indexes below
-- CREATE INDEX IF NOT EXISTS idx_products_column ON products(column);
