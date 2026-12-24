<div align="center">

![ProletarTech](assets/readme-banner.png)

**Buku servis Honda Scoopy FI 2015 (K16R · mesin K44 · ISS) yang jalan penuh di browser, tanpa internet, tanpa server, tanpa instalasi.**

🔧 **[BUKA APLIKASINYA →](https://proletartech.github.io/SCOOPY-FI-BUKU-SERVIS/)**

</div>

---

Ini bukan halaman info. Ini buku servis yang bisa disunting: katalog suku cadang berfoto, gambar
*exploded*, jadwal servis, spesifikasi torsi, batas aus, diagnosis DTC, diagram pengkabelan, dan
prosedur bongkar — semuanya di satu berkas HTML yang bisa dipakai di bengkel tanpa sinyal.

## Versi yang tersedia

| Berkas | Isi | Ukuran |
|---|---|---|
| [`index.html`](https://proletartech.github.io/SCOOPY-FI-BUKU-SERVIS/) — **halaman utama** | **Lengkap.** Katalog part + foto + exploded view, jadwal servis, spesifikasi, DTC, odometer, ilustrasi garasi piksel | ~9,7 MB |
| [`Scoopy_Garage_199X_Arcade_Worlds_Electrical_Lab.html`](https://proletartech.github.io/SCOOPY-FI-BUKU-SERVIS/Scoopy_Garage_199X_Arcade_Worlds_Electrical_Lab.html) | Lengkap **+ Electrical Lab** (diagram listrik K16R tertanam di dalamnya) | ~8,5 MB |
| [`Scoopy_Garage_199X.html`](https://proletartech.github.io/SCOOPY-FI-BUKU-SERVIS/Scoopy_Garage_199X.html) | **Ringkas** — tanpa layer arcade, muat lebih cepat di HP lama | ~7,0 MB |
| [`Scoopy_K16R_Electrical_Lab_v3.html`](https://proletartech.github.io/SCOOPY-FI-BUKU-SERVIS/Scoopy_K16R_Electrical_Lab_v3.html) | **Electrical Lab saja** — penelusuran rangkaian PGM-FI, ISS, ACG | ~2,1 MB |
| [`versi.html`](https://proletartech.github.io/SCOOPY-FI-BUKU-SERVIS/versi.html) | Daftar pemilih keempat versi di atas | ~10 KB |

Berkas lama `Scoopy_Garage_199X_Arcade_Worlds_Database_v3.html` masih ada sebagai pengalih ke
halaman utama, jadi tautan lama tetap jalan.

## Halaman part untuk pencarian

Selain aplikasinya, repo ini serve `suku-cadang/` — 48 halaman **HTML murni tanpa JavaScript**
(isinya sama, datanya dibaca dari berkas basis data yang sama):

- `suku-cadang/index.html` — 46 blok gambar katalog + glosarium istilah bengkel → nomor part
- `suku-cadang/<blok>.html` — satu halaman per blok: gambar exploded, tabel nomor part, qty,
  dan tautan langsung ke halaman PDF katalog
- `suku-cadang/nomor-part.html` — 729 nomor urut A–Z

Gambar exploded yang di aplikasi berupa base64, di halaman ini dikeluarkan jadi berkas
`img/ex/*.jpg` supaya bisa ikut terindeks Google Images. Total 48 halaman ±1,2 MB, halaman
terbesar 274 KB.

## Isi datanya

- **917 foto part** asli katalog (`img/pn/`), dinamai menurut nomor part Honda
- **46 gambar exploded view** hasil vektor dari halaman katalog
- **729 nomor part unik** dari Katalog Suku Cadang Scoopy eSP K16 (2015 TG)
- Jadwal servis berkala, torsi, batas aus, dan tekanan ban sesuai suplemen Pedoman Reparasi
- Tabel diagnosis DTC lengkap dengan prosedur pemeriksaannya
- Prosedur bongkar–pasang mesin dan CVT
- Peta ECU Keihin K25G (diambil dari export TunerPro milik sendiri)
- 5 PDF rujukan ikut di-host di repo, jadi tautan halaman `#page=` tetap jalan offline

## Dipakai offline

Tidak ada *build step*, tidak ada dependensi, tidak ada CDN.

```bash
git clone https://github.com/ProletarTech/SCOOPY-FI-BUKU-SERVIS.git
```

lalu buka salah satu berkas `.html` langsung dari Finder/Explorer. Foto part tetap tampil karena
`img/` ikut di-clone. Untuk di HP: salin folder repo, buka HTML-nya lewat aplikasi berkas.

Kalau cuma mau satu berkas dan tidak mau repot dengan folder `img/`, pakai versi online di tautan
di atas.

## Data kamu tetap di tangan kamu

Riwayat servis, odometer, dan catatan tersimpan di browser lewat IndexedDB / localStorage. Tidak ada
satu permintaan jaringan pun yang mengirim data ke mana-mana. Tombol ekspor menghasilkan berkas JSON
yang bisa diimpor lagi di perangkat lain.

```
Scoopy_K16R_Technical_Database_v3.json   cadangan basis data teknis
Scoopy_K16R_Electrical_Database.json     cadangan basis data kelistrikan
```

## Susunan repo

```
├── index.html                              buku servis lengkap (halaman utama situs)
├── versi.html                              pemilih versi
├── Scoopy_Garage_199X*.html                2 varian buku servis + pengalih nama lama
├── Scoopy_K16R_Electrical_Lab_v3.html      Electrical Lab berdiri sendiri
├── Scoopy_K16R_*.json                      basis data yang bisa diekspor/diimpor
├── img/pn/                                 917 foto part (nama = nomor part Honda)
├── assets/                                 logo, ikon, pratinjau sosial
├── *.pdf                                   katalog & pedoman reparasi (rujukan)
├── robots.txt · sitemap.xml · .nojekyll    konfigurasi GitHub Pages
```

`assets/` berisi logo ProletarTech dalam beberapa varian: `logo-tile.png` (kotak arang, dipakai di
kepala halaman), `logo-sage.png` (garis sage, latar transparan, untuk dasar gelap), `logo-ink.png`
(varian hijau tua untuk dasar kertas), plus `favicon.png`, `apple-touch-icon.png`, dan
`og-cover.png`.

## Catatan hak cipta

Honda, Scoopy, dan eSP adalah merek dagang PT Astra Honda Motor. Katalog suku cadang dan Pedoman
Reparasi adalah materi rujukan milik AHM — berkas-berkas itu ada di repo ini sebagai arsip teknis
pribadi, bukan sebagai karya milik proyek ini, dan tidak untuk diperdagangkan. Nomor part, torsi,
dan prosedur adalah hak AHM; tanda `?` di aplikasi menandai angka yang merupakan praktik pemilik,
bukan angka buku.

Aplikasi ini alat deteksi kerusakan, bukan pengganti mekanik. Patokan terbaik tetap kondisi motor
milik sendiri.

---

<div align="center">

**ProletarTech** — peralatan bengkel & data teknis. Dibuat buat dipakai, bukan buat dipajang.

[github.com/ProletarTech](https://github.com/ProletarTech)

</div>
