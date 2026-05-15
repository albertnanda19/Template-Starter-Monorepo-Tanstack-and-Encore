# Changesets

## Cara Membuat Changeset Baru

Jalankan perintah berikut dari root project:

```bash
bun changeset
```

Ini akan memandu Anda melalui proses pembuatan changeset:
1. Pilih package yang berubah (spasi untuk memilih, enter untuk lanjut)
2. Tentukan jenis change: `major`, `minor`, atau `patch`
3. Tulis deskripsi perubahan

## Cara Apply Versioning

Setelah changeset dibuat, jalankan:

```bash
bun version-packages
```

Ini akan:
- Membump versi package sesuai dengan changeset
- Memperbarui dependencies internal yang terpengaruh
- Membuat entry changelog di setiap package

## Cara Release

```bash
bun release
```

Ini akan:
1. Menjalankan `turbo build` untuk memastikan semua build berhasil
2. Menjalankan `changeset publish` untuk publish ke registry

## Kapan Harus Membuat Changeset

Buat changeset setiap kali ada perubahan yang perlu di-track di changelog:

| Situasi | Buat Changeset? |
|---------|-----------------|
| Menambahkan fitur baru | ✅ Ya (`minor`) |
| Memperbaiki bug | ✅ Ya (`patch`) |
| Perubahan breaking | ✅ Ya (`major`) |
| Update dokumentasi saja | ❌ Tidak |
| Refactor internal | ❌ Tidak (kecuali mengubah API publik) |
| Update devDependencies | ❌ Tidak |
