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
  rec: { top: 0, topN: "-", mut: 0, mutN: "-", untung: 0, palsu: 0 },
  bos: 0,
  bosT: 0,
  koin: 0,
  eq: {},
  pakai: [],
  palu: [],
  mile: {},
  museum: [],
  musLv: 0,
  mute: 0,
  vib: 1,
  theme: 0,
  pity: 0,
  rep: 0,
  deco: 0,
  staff: 0,
  pres: 0,
  stat: {
    menang: 0,
    jual: 0,
    brankas: 0,
    kirim: 0,
    cepat: 0,
    pekan: 0,
    war: 0,
  },
  ach: {},
  day: null,
  skill: {},
  log: [],
  tut: 0,
  rev: 4,
});

// ---- Skill tree prestise (poin = total prestise - terpakai) ----
const skillLv = (id) => (S.skill && S.skill[id]) || 0;
const skillTerpakai = () =>
  SKILL_TREE.reduce((a, x) => a + skillLv(x.id), 0);
const skillPoin = () => Math.max(0, (S.pres || 0) - skillTerpakai());

// ---- Buku kas (25 transaksi terakhir) ----
function catatKas(tipe, ket, nom) {
  if (!Number.isFinite(nom) || nom === 0) return;
  if (!Array.isArray(S.log)) S.log = [];
  S.log.unshift({
    t: Date.now(),
    k: String(tipe || "umum").slice(0, 14),
    n: String(ket || "-").slice(0, 70),
    v: Math.round(nom),
  });
  if (S.log.length > 25) S.log.length = 25;
}

// ---- Prestise bertingkat (endgame) ----
const TIER_PRESTISE = [
  { min: 0, n: "Pemula", d: "Belum ada bonus prestise." },
  { min: 1, n: "Juragan Muda", d: "+25% jual per level prestise (bonus dasar)." },
  { min: 2, n: "Taipan Gudang", d: "+10% luck dasar." },
  { min: 3, n: "Sultan Lelang", d: "+10% harga jual toko." },
  { min: 4, n: "Legenda Pasar", d: "+25% pemasukan museum." },
  { min: 5, n: "Dewa Lelang", d: "+15% harga jual toko & +15% luck." },
];
function tierPrestise() {
  const p = S.pres || 0;
  let idx = 0;
  for (let i = 0; i < TIER_PRESTISE.length; i++)
    if (p >= TIER_PRESTISE[i].min) idx = i;
  const nextT = TIER_PRESTISE.find((t) => t.min > p) || null;
  return { idx, ...TIER_PRESTISE[idx], next: nextT };
}
const luckTier = () =>
  ((S.pres || 0) >= 2 ? 0.1 : 0) + ((S.pres || 0) >= 5 ? 0.15 : 0);
const jualTierMu = () =>
  ((S.pres || 0) >= 3 ? 1.1 : 1) * ((S.pres || 0) >= 5 ? 1.15 : 1);
const museumTierMu = () => ((S.pres || 0) >= 4 ? 1.25 : 1);

// ---- Papan rekor lokal (disimpan terpisah dari save) ----
const LB_KEY = "jg_rekor",
  LB_MAX = 10;
function skorPemain() {
  try {
    const idxLengkap = V.filter((v, k) => found(k) == v.l.length).length;
    return Math.round(
      Math.log10(Math.max(1, worth())) * 400 +
        (S.pres || 0) * 250 +
        idxLengkap * 120 +
        (S.stat?.menang || 0) * 5 +
        (S.musLv || 0) * 30 +
        Object.keys(S.ach || {}).length * 15,
    );
  } catch (e) {
    return 0;
  }
}
function bacaRekorLokal() {
  try {
    const o = JSON.parse(localStorage.getItem(LB_KEY) || "[]");
    if (!Array.isArray(o)) return [];
    return o
      .filter((x) => x && typeof x === "object" && Number.isFinite(x.skor))
      .sort((a, b) => b.skor - a.skor)
      .slice(0, LB_MAX);
  } catch (e) {
    return [];
  }
}
function simpanRekorLokal(alasan = "") {
  try {
    const daftar = bacaRekorLokal();
    const entri = {
      skor: skorPemain(),
      worth: Math.round(worth()),
      pres: S.pres || 0,
      musLv: S.musLv || 0,
      menang: S.stat?.menang || 0,
      idx: V.filter((v, k) => found(k) == v.l.length).length,
      t: Date.now(),
      alasan: String(alasan || "manual").slice(0, 24),
    };
    // hindari duplikat skor+prestise yang sama
    if (
      daftar.some(
        (x) =>
          x.skor === entri.skor &&
          x.pres === entri.pres &&
          x.musLv === entri.musLv &&
          x.idx === entri.idx,
      )
    )
      return daftar;
    daftar.push(entri);
    daftar.sort((a, b) => b.skor - a.skor);
    const top = daftar.slice(0, LB_MAX);
    localStorage.setItem(LB_KEY, JSON.stringify(top));
    return top;
  } catch (e) {
    return bacaRekorLokal();
  }
}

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
let modeLelang = "normal";
let view = "lelang",
  A = null,
  JUAL = null,
  offer = null,
  msg = "Pilih venue untuk mulai menawar.",
  loot = [],
  iv = 0,
  sure = 0;

let kode = "";

let fr = -1,
  fm = 0,
  wil = 0,
  batas = 15,
  cariInv = "",
  urutInv = "baru",
  idxFilter = "semua",
  bukaKas = 0;
