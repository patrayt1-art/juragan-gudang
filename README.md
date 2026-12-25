# Juragan Gudang (v4)

Game lelang gudang bergaya Indonesia yang berjalan statis di GitHub Pages (kini mendukung PWA offline):
<https://patrayt1-art.github.io/juragan-gudang/>

Tidak ada dependensi eksternal, CDN, atau build step. Cukup buka `index.html`
(atau sajikan folder ini lewat web server statis).

## Fitur baru v4

- **Bugfix inti**:
  - Barang `PALSU` yang sudah diperiksa kini bisa dibuang (`🗑️ Buang palsu`) agar tidak memenuhi slot gudang permanen.
  - Perbaikan pesan koin gacha (`10 koin`, bukan `$10 koin`).
  - Validasi ulang `akhirPekan()` saat memulai lelang biasa agar tidak membuka lelang akhir pekan di luar Sabtu–Minggu.
  - Info syarat minimal venue untuk **seluruh 12 gavel** (termasuk Gavel Bintang v15 & Gavel Waktu v16) dibangkitkan otomatis dari `MIN_VENUE_GAVEL`.
- **24 venue penuh** di 4 wilayah (Kota, Petualangan, Angkasa, Kosmik — masing-masing 6 venue) dengan 2 set koleksi Kosmik baru.
- **Titip Lelang (lelang balik)**: lelang barang Langka+ milikmu langsung ke rival AI untuk mencari tawaran tertinggi.
- **Taktik lelang (1× per lelang)**: `👁️ Intip +1` barang tersembunyi & `❄️ Bekukan 4 dtk` timer + rival.
- **6 karakter rival AI** acak per lelang (termasuk Mbak Citra, Opa Darma, dan Tuan Viktor).
- **Skill tree prestise**: setiap prestise memberi `+1` poin skill permanen (`Negosiator`, `Insting Tajam`, `Aura Hoki`, `Koneksi Panitia`, `Kurator Andal`, `Manajer Gudang`).
- **Buku Kas** (25 transaksi terakhir lengkap dengan ringkasan masuk, keluar, dan laba bersih).
- **QoL & UI**: cari & sortir di Gudang, filter `Semua/Ditemukan/Belum` + progres global di Index, tombol `⚡ Lewati` perjalanan, panduan singkat pemain baru, kartu skor tantangan harian yang bisa disalin, `tabular-nums`, dan efek Web Audio yang lebih halus (`sfx()`).
- **PWA Offline**: `manifest.json`, `icon.svg`, dan `sw.js` dengan path relatif agar aman di subpath GitHub Pages.
- **Automated test**: `node tests/run.js` (tanpa dependensi eksternal).

## Struktur file

```
index.html          markup + meta + PWA + urutan pemuatan CSS & script
manifest.json       manifest PWA (path relatif)
icon.svg            ikon aplikasi SVG lokal
sw.js               service worker offline-first
css/
  base.css          variabel warna, reset, elemen dasar, tombol, nav
  komponen.css      venue, pintu lelang, kartu, toast, modal, komponen UI
  qol.css           tema gelap, badge, animasi, aksesibilitas, style v4
js/                 script klasik berurutan (bukan ES module)
  data.js           rarity, mutasi, gavel, MIN_VENUE_GAVEL, RIVAL_POOL, SKILL_TREE,
                    perlengkapan, 24 venue, upgrade, kendaraan, event, misi, pencapaian
  save.js           tulis localStorage key "jg", backup otomatis 5 slot, validasi save v4
  state.js          state awal fresh(), skill prestise, buku kas, runtime UI state
  utils.js          referensi DOM, format rupiah, acak, nilai, bonus skill, tombol
  ui.js             toast, dialog modal, peringatan dana/gavel, panel pindah
  fx.js             Web Audio (nada/sfx/bunyi), getar, animasi uang, efek buka hadiah
  gacha.js          luck (termasuk skill Aura Hoki), gacha + pity, efek perlengkapan
  lelang.js         mesin lelang, taktik intip/beku, titip lelang, rival AI
  toko.js           buku kas, penjualan, etalase, tick pembeli (aman saat mengetik)
  museum.js         set koleksi (13 set), pemasukan museum (+skill Kurator)
  misi.js           prestise, skill tree, tantangan harian, filter/sortir, statistik
  render.js         render seluruh tab, Titip Lelang, taktik, cari/sortir, filter index
  actions.js        aksi data (skill, kas, intip, beku, titip, salin skor, ekspor/impor)
  events.js         delegasi klik data-a, input/change filter, modal, Escape
  main.js           autosave, simpan saat keluar, render awal, registrasi SW
tests/
  run.js            unit & smoke test otomatis (node tests/run.js)
```

## Pengujian

```bash
node tests/run.js
```
