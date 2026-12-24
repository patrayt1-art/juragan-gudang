# Juragan Gudang

Game lelang gudang bergaya Indonesia yang berjalan statis di GitHub Pages:
<https://patrayt1-art.github.io/juragan-gudang/>

- Lelang langsung selesai dan pemain menang begitu tawarannya tidak lagi
  disanggupi rival (tanpa menunggu timer habis), di semua venue dan mode.
- Upgrade Etalase (`rak`) bisa sampai level 50 (+2 slot pajangan per level,
  total maksimal 103 slot); save lama tetap kompatibel.

Tidak ada dependensi eksternal, CDN, atau build step. Cukup buka `index.html`
(atau sajikan folder ini lewat web server statis).

## Struktur file

```
index.html          markup + meta + urutan pemuatan CSS & script
css/
  base.css          variabel warna, reset, elemen dasar, tombol, nav
  komponen.css      venue, pintu lelang, kartu, toast, modal, komponen UI
  qol.css           tema gelap, badge, animasi, aksesibilitas, responsif
js/                 script klasik berurutan (bukan ES module)
  data.js           rarity, mutasi, gavel, perlengkapan, venue, upgrade,
                    kendaraan, event harian, misi, pencapaian
  save.js           tulis localStorage key "jg", badge simpan, validasi
                    save/kode impor (termasuk flag palsu permanen)
  state.js          state awal fresh(), muat localStorage.jg, state runtime
  utils.js          referensi DOM, format rupiah, acak, nilai, index, tombol
  ui.js             toast, dialog modal, peringatan dana/gavel, panel pindah
  fx.js             AudioContext, bunyi, efek buka hadiah
  gacha.js          luck, gacha perlengkapan, efek perlengkapan terpasang
  lelang.js         mesin lelang: mulai, tick timer, menang instan, selesaikan lelang
  toko.js           penjualan, etalase, tick pembeli, cek hadiah
  museum.js         set koleksi, pemasukan museum, tick museum
  misi.js           prestise, bab cerita, filter, lebur, statistik, misi, index
  render.js         render seluruh tab ke #app
  actions.js        aksi data (pajang, obral, gavel, gacha, kunci, ekspor/impor)
  events.js         delegasi klik data-a, tombol modal, tombol Escape
  main.js           autosave, simpan saat tab disembunyikan/keluar, render awal
```

Script dimuat berurutan dan berbagi scope global (seperti versi satu file
sebelumnya), jadi urutan di `index.html` penting: `data` → `save` → `state` →
`utils` → `ui` → `fx` → `gacha` → `lelang` → `toko` → `museum` → `misi` →
`render` → `actions` → `events` → `main`.

Semua path relatif agar aman di subpath GitHub Pages (`/juragan-gudang/`).

## Save

- Progres tersimpan di `localStorage` dengan key `jg` (JSON).
- Menu **Pindahkan progres** membuat/memuat kode save Base64 dengan format yang
  sama seperti versi lama, jadi save lama tetap bisa dimuat.
- Validasi save ketat dan mempertahankan flag barang palsu, terkunci, dan
  brankas.
