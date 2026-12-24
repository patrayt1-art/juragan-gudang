/* STATE & INISIALISASI SAVE
 * Deklarasi state lintas modul, state awal fresh(), pemuatan
 * localStorage.jg, dan variabel runtime bersama.
 */

const fresh = () => ({
  cash: 300,
  inv: [],
  shelf: [],
  truck: 0,
  rak: 0,
  mata: 0,
  hoki: 0,
  kasir: 0,
  idx: {},
  order: null,
  veh: 0,
  luck: 0,
  potT: 0,
  bab: 0,
  rec: { top: 0, topN: "-", mut: 0, mutN: "-", untung: 0 },
  bos: 0,
  bosT: 0,
  koin: 0,
  eq: {},
  pakai: [],
  palu: [],
  mile: {},
  museum: [],
  mute: 0,
  rep: 0,
  deco: 0,
  staff: 0,
  pres: 0,
  stat: { menang: 0, jual: 0, brankas: 0, kirim: 0 },
  ach: {},
  day: null,
  rev: 2,
});

let gv = 0,
  pilih = 0;

let yk = -1;

let trip = null;
let S = fresh();
try {
  const raw = localStorage.jg;
  if (raw) S = bersihkanSave(JSON.parse(raw));
} catch (e) {
  try {
    const raw = localStorage.jg,
      o = raw ? JSON.parse(raw) : null;
    if (o && typeof o === "object" && o.cash >= 0 && Array.isArray(o.inv))
      S = { ...fresh(), ...o };
  } catch (_) {
    S = fresh();
  }
}
let view = "lelang",
  A = null,
  offer = null,
  msg = "Pilih venue untuk mulai menawar.",
  loot = [],
  iv = 0,
  sure = 0;

let kode = "";

let fr = -1,
  fm = 0,
  wil = 0,
  batas = 15;
