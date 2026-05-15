CREATE TABLE IF NOT EXISTS migration_log (
  id           SERIAL PRIMARY KEY,
  service      VARCHAR(100) NOT NULL,
  filename     VARCHAR(255) NOT NULL,
  applied_at   TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  checksum     VARCHAR(64) NOT NULL,
  UNIQUE(service, filename)
);
