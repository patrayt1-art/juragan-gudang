/* UTILITAS & FORMAT
 * Referensi DOM utama, format rupiah, angka acak, perhitungan nilai,
 * item/index, tombol, dan status lelang.
 */

const app = document.getElementById("app"),
  $ = (n) => {
    n = Math.round(n);
    if (Math.abs(n) < 1000) return "$" + n;
    let e = Math.floor(Math.log10(Math.abs(n)) / 3),
      x = n / 1000 ** e;
    if (Math.abs(x) >= 999.995) {
      x /= 1000;
      e++;
    }
    let u = ["", "K", "M", "B", "T"][e];
    if (!u) {
      let i = e - 5,
        s = "";
      for (let d = 0; d < 2 || i > 0; d++) {
        s = String.fromCharCode(97 + (i % 26)) + s;
        i = Math.floor(i / 26);
      }
      u = s;
    }
    return "$" + +x.toFixed(2) + u;
  };
const rnd = (a, b) => a + Math.random() * (b - a),
  any = (a) => a[(Math.random() * a.length) | 0];
function pick(ws) {
  let r = Math.random() * ws.reduce((a, b) => a + b),
    i = 0;
  while ((r -= ws[i]) > 0) i++;
  return i;
}
const cap = () => 8 + S.truck * 5 + VH[S.veh][3] + skillLv("hemat") * 10,
  slots = () => 3 + S.rak * RAK_PER_LV + skillLv("hemat") * 5;
const nilaiVH = () => VH.slice(1, S.veh + 1).reduce((a, v) => a + v[2], 0),
  jumlah = (a) => a.reduce((t, i) => t + i.v, 0);
const worth = () =>
  nilaiVH() +
  S.cash +
  [...S.inv, ...S.shelf, ...S.museum].reduce((a, i) => a + i.v, 0);
const found = (k) => V[k].l.filter((n) => S.idx[k + n]).length;
const lvl = () => 1 + Math.floor(S.rep / 20);
const bonus = () =>
  (1 +
    0.1 * V.filter((v, k) => found(k) == v.l.length).length +
    0.05 * S.deco +
    0.03 * (lvl() - 1) +
    (ev() == 1 ? 0.2 : 0) +
    0.08 * SETS.filter(lengkap).length +
    0.08 * skillLv("nego")) *
  (1 + 0.25 * S.pres) *
  jualTierMu();
function daily() {
  const d = new Date().toDateString();
  if (S.day?.d != d) S.day = { d, base: { ...S.stat }, got: {} };
}
function item(k, minR = 0, mutBoost = 0) {
  const v = V[k];
  let r = pick(
    v.w.map((w, j) => (j > 1 ? w * (1 + buff("langka")) * luck() : w)),
  );
  if (r < minR) r = minR;
  const b = any(v.l.filter((n, j) => Math.floor((j * 6) / v.l.length) == r));
  const m = pick(
    M.map(
      (x, j) =>
        x[2] *
        (x[1] > 1
          ? (1 + S.hoki * 0.35 + mutBoost) *
            (ev() == 0 ? 2 : 1) *
            (1 + buff("mutasi")) *
            luck()
          : 1) *
        (GV[gv][2].includes(j) ? 10 : 1),
    ),
  );
  return {
    k,
    b,
    r,
    m,
    f: r > 2 && Math.random() < 0.08 ? 1 : 0,
    v: Math.max(2, Math.round(v.base * R[r][2] * M[m][1] * rnd(0.8, 1.2))),
  };
}
const name = (i) => (i.b ? i.b + (i.m ? " " + M[i.m][0] : "") : i.n);
const tag = (i) =>
  `<b style="color:${R[i.r][1]}">${name(i)}</b> <small><i class="pill" style="background:${R[i.r][1]}">${R[i.r][0]}</i>${i.m ? "· ×" + M[i.m][1] + " " : ""}· nilai ${$(i.v)}</small>${i.palsu ? ' <i class="pill bad">PALSU</i>' : ""}${i.lk ? ' <i class="pill lock">TERKUNCI</i>' : ""}${i.s ? ' <i class="pill lock">BRANKAS</i>' : ""}`;
function order() {
  const k = any(V.map((v, k) => k).filter((k) => worth() >= V[k].need)),
    v = V[k],
    j = (Math.random() * v.l.length * 0.6) | 0;
  S.order = {
    k,
    b: v.l[j],
    p: Math.round(v.base * R[Math.floor((j * 6) / v.l.length)][2] * 3),
  };
}
const btn = (a, t, off, c = "") =>
  `<button type="button" class="${c}" data-a="${a}" ${off ? "disabled" : ""}>${t}</button>`;
const meter = (p, id = "") =>
  `<div class="tr"><div class="bar" id="${id}" style="width:${Math.min(100, p)}%"></div></div>`;

const esc = (x) =>
  String(x).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const diskonPanitia = () => Math.max(0.5, 1 - 0.05 * skillLv("diskon"));
const feeGavel = (v, g) => Math.round(v.start * GV[g][3] * diskonPanitia());
const awalLelang = (v, pol) =>
  Math.round(
    v.start * (pol ? pol + 1 : 1) * (ev() == 2 ? 0.7 : 1) * diskonPanitia(),
  );
const gavelAktif = () => (pilih && S.palu.includes(pilih) ? pilih : 0);
function bisaLelang(k, pol) {
  const v = V[k],
    g = gavelAktif(),
    fee = feeGavel(v, g),
    awal = awalLelang(v, pol);
  return { g, fee, awal, cukup: S.cash >= fee + awal };
}
