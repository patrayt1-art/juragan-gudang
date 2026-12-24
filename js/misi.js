/* MISI, PENCAPAIAN, BAB CERITA & INDEX
 * Target prestige, bab cerita, filter, peleburan mutasi, statistik,
 * artikel, misi harian, dan hadiah index.
 */

const target = () => 1e9 * 100 ** S.pres;
const CR = [
  ["Menangkan lelang pertama", () => S.stat.menang >= 1, 100],
  ["Jual 5 barang di etalase", () => S.stat.jual >= 5, 300],
  ["Beli Motor bak", () => S.veh >= 1, 500],
  ["Temukan 10 barang di Lapak Rongsok", () => found(0) >= 10, 800],
  ["Temukan gavel pertamamu", () => S.palu.length >= 1, 1500],
  ["Capai Net Worth $6K", () => worth() >= 6000, 2000],
  ["Menangkan Lelang Bos", () => S.bos >= 1, 5000],
  ["Dapatkan mutasi ×10 atau lebih", () => S.rec.mut >= 10, 15000],
  ["Capai Net Worth $1M", () => worth() >= 1e6, 1e5],
  ["Capai Net Worth $3T", () => worth() >= 3e12, 1e11],
  ["Raja Lelang", () => S.stat.menang >= 100, 5e7],
  ["Juragan Sejati", () => S.veh >= 8, 1e10],
];
const cerita = () => {
  const c = CR[S.bab];
  return c
    ? `<div class="c row"><div><b>📖 Bab ${S.bab + 1}: ${c[0]}</b><small>Hadiah ${$(c[2])}</small></div>${btn("bab", "Klaim", !c[1]())}</div>`
    : '<div class="c">👑 Semua bab cerita selesai.</div>';
};
const lolos = (i) => (fr < 0 || i.r == fr) && (!fm || i.m > 0);
const filter = () =>
  (S.inv.length > batas
    ? btn(
        "lagi",
        "Tampilkan lebih banyak (" + (S.inv.length - batas) + ")",
        0,
        "s",
      )
    : "") +
  `<div class="row" style="justify-content:flex-start;margin:8px 0">${btn("fr:-1", "Semua", 0, fr < 0 ? "" : "s")}${R.map((r, n) => btn("fr:" + n, r[0], 0, fr == n ? "" : "s")).join("")}${btn("fm", fm ? "✔ Hanya mutasi" : "Hanya mutasi", 0, fm ? "" : "s")}</div>`;
const naik = (m) =>
  M.map((x, j) => j)
    .filter((j) => M[j][1] >= M[m || 0][1] * 3.5)
    .sort((a, b) => M[a][1] - M[b][1])[0];
const kembar = (i) =>
  S.inv.filter(
    (x) =>
      x.k == i.k &&
      x.b == i.b &&
      x.m == i.m &&
      !x.lk &&
      !x.s &&
      !x.f &&
      !x.palsu,
  );
const KOL = [
    ["Nyonya Kilau", [3, 5, 6, 7, 10, 19, 20]],
    ["Pak Kutub", [8, 11]],
    ["Bang Bara", [12, 13]],
    ["Mbah Mistis", [14, 16]],
    ["Profesor Antariksa", [17, 18, 21, 22, 23]],
    ["Kakek Nostalgia", [1, 2, 4, 9]],
  ],
  kol = () => KOL[Math.floor(Date.now() / 12e4) % KOL.length];
const kartuKol = () =>
  `<div class="c"><b>🧐 ${kol()[0]} sedang di kota</b><small>Mau membayar 40% lebih untuk mutasi ${kol()[1]
    .map((j) => M[j][0])
    .join(
      ", ",
    )}. Naikkan harganya di etalase. Berganti tiap 2 menit.</small></div>`;
const statistik = () =>
  `<h2>Statistik</h2><div class="c">${[
    ["Barang termahal", S.rec.topN + " (" + $(S.rec.top) + ")"],
    ["Mutasi tertinggi", S.rec.mutN],
    [
      "Untung/rugi lelang",
      (S.rec.untung < 0 ? "−" : "+") + $(Math.abs(S.rec.untung)),
    ],
    ["Lelang dimenangkan", S.stat.menang],
    ["Bos dikalahkan", S.bos],
    ["Barang terjual di etalase", S.stat.jual],
  ]
    .map(([n, v]) => `<div class="row"><small>${n}</small><b>${v}</b></div>`)
    .join("")}</div>`;
function catat(got, untung) {
  S.rec.untung += untung;
  got.forEach((i) => {
    if (i.v > S.rec.top) {
      S.rec.top = i.v;
      S.rec.topN = name(i);
    }
    if (i.m && M[i.m][1] > S.rec.mut) {
      S.rec.mut = M[i.m][1];
      S.rec.mutN = M[i.m][0] + " ×" + M[i.m][1];
    }
  });
}
const boleh = (i, n) =>
  !i.lk &&
  i.r < n &&
  !i.s &&
  !i.palsu &&
  !(S.order && i.k == S.order.k && i.b == S.order.b);
const TG = [
  [25, 20],
  [50, 60],
  [100, 200],
];
const miles = (k) =>
  `<div class="c"><b>Hadiah Index</b><div class="row">${TG.map(([p, x]) => btn("mile:" + p, S.mile[k + "-" + p] ? p + "% ✔" : p + "%: " + $(V[k].base * x), S.mile[k + "-" + p] || found(k) * 100 < V[k].l.length * p)).join("")}</div></div>`;
