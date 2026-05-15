# Contributing

## Commit Message Format

Semua commit **wajib** mengikuti format **Conventional Commits**:

```
type(scope): subject
```

### Contoh Commit Valid

| Commit | Keterangan |
|--------|------------|
| `feat(auth): add login endpoint` | Fitur baru pada scope auth |
| `fix(ui): correct button padding` | Perbaikan bug pada scope ui |
| `docs(readme): update installation guide` | Perubahan dokumentasi |
| `style(theme): format tailwind classes` | Perubahan style (bukan meaningful) |
| `refactor(api): simplify error handling` | Refaktor kode tanpa perubahan behavior |
| `perf(db): optimize query indexing` | Perbaikan performa |
| `test(health): add edge case tests` | Penambahan test |
| `build(deps): update hono to v4` | Build system atau dependency |
| `ci(github): add deploy workflow` | Perubahan CI/CD |
| `chore(lint): configure biome` | Tugas maintenance |
| `revert: rollback user creation` | Revert commit sebelumnya |

### Contoh Commit **Tidak Valid** (dan Alasannya)

| Commit | Alasan |
|--------|--------|
| `fix:correct bug` | Spasi setelah `:` hilang |
| `add new feature` | Tidak pakai type prefix |
| `FIX(UI): correct button` | Type `FIX` tidak dikenal (harus lowercase) |
| `feat(Auth): add endpoint` | Scope `Auth` harus lowercase `auth` |
| `fix(auth): Add endpoint` | Subject diawali huruf kapital |
| `docs(auth): memperbaiki typo dan update dokumentasi serta menambahkan contoh penggunaan yang lebih detail` | Subject melebihi 100 karakter |
| `style(auth):` | Subject kosong |

## Available Types

| Type | Kegunaan |
|------|----------|
| `feat` | Penambahan fitur baru |
| `fix` | Perbaikan bug |
| `docs` | Perubahan dokumentasi (README, JSDoc, dll.) |
| `style` | Perubahan yang tidak meaningful (formatting, whitespace, missing semicolons) |
| `refactor` | Perubahan kode yang bukan fix atau fitur baru |
| `perf` | Perubahan yang meningkatkan performa |
| `test` | Penambahan atau perbaikan test |
| `build` | Build system, dependency, atau tool external |
| `ci` | Perubahan konfigurasi CI/CD |
| `chore` | Tugas maintenance (update config, rename file, dll.) |
| `revert` | Mengembalikan commit sebelumnya |
