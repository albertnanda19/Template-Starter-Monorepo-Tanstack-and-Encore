# Migration System

Migration dikelola oleh Encore secara native dan otomatis dijalankan
saat `encore run` atau deployment. Jangan gunakan Drizzle Kit untuk migration.

## Available Commands

### Generate Migration File

```bash
bun migration:generate --service <service> --name <name> [--template <type>]
```

Options:
- `--service`: Nama service (required). Contoh: `users`, `products`
- `--name`: Nama migration dalam snake_case (required). Contoh: `create_products_table`
- `--template`: Template yang digunakan (optional, default: `create-table`):
  - `create-table`: Template untuk membuat tabel baru
  - `alter-table`: Template untuk mengubah tabel
  - `create-index`: Template untuk membuat index
  - `drop-table`: Template untuk menghapus tabel
  - `custom`: Template kosong untuk SQL custom

Examples:

```bash
# Buat migration untuk tabel products di service products
bun migration:generate --service products --name create_products_table

# Buat migration alter table dengan template spesifik
bun migration:generate --service users --name add_phone_column --template alter-table

# Buat migration index
bun migration:generate --service products --name add_products_search_index --template create-index
```

### List All Migrations

```bash
bun migration:list
```

### Validate Migration Files

```bash
bun migration:validate
```

Validasi naming convention dan urutan nomor migration.

### Check Migration Status

```bash
bun migration:status
```

Tampilkan migration mana yang sudah dan belum diapply.

## Migration File Format

File: `{number}_{description}.up.sql`

Rules:
- Nomor harus berurutan mulai dari 1 tanpa gap
- Deskripsi menggunakan snake_case
- JANGAN modifikasi file yang sudah diapply
- JANGAN hapus file migration

## How Encore Runs Migrations

Encore otomatis mendeteksi folder `migrations/` di dalam setiap service folder
dan menjalankan semua `.up.sql` files secara berurutan saat:
- `encore run` (development)
- Deployment ke Encore Cloud
