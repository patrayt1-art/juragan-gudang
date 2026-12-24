/* MUSEUM & SET KOLEKSI
 * Daftar set koleksi, status lengkap, pemasukan museum, tampilan museum,
 * dan tick pemasukan tiap 10 detik.
 */

const SETS = [
  ["Bajak Laut", ["2Kompas", "2Teropong", "2Peta Kuno"]],
  ["Studio Musik", ["1Gitar Vintage", "1Jukebox", "3Biola Maestro"]],
  ["Pilot Perang", ["4Jaket Pilot", "4Baling-Baling", "4Prototipe Jet"]],
  ["Harta Kerajaan", ["5Pedang Emas", "5Mahkota Raja", "5Singgasana Mini"]],
  ["Nostalgia", ["0Jam Weker", "0Celengan Jadul", "1Konsol Retro"]],
  [
    "Bengkel Klasik",
    ["1Ember Cat", "1Kursi Rotan", "1Kipas Angin", "1Sepeda Lipat"],
  ],
  [
    "Perwira Udara",
    ["4Jaket Pilot", "4Motor Perang", "4Jip Klasik", "4Medali Perak"],
  ],
];
const lengkap = (s) => s[1].every((k) => S.idx[k]);
const sets = () =>
  "<h2>Set koleksi</h2>" +
  SETS.map(
    (s) =>
      `<div class="c"><b>${lengkap(s) ? "✅" : "⬜"} Set ${s[0]}</b><small>${s[1].map((k) => (S.idx[k] ? "✔ " : "") + k.slice(1) + " (" + V[k[0]].n + ")").join(", ")}. Bonus jual +8%.</small></div>`,
  ).join("");
const hasil = () => Math.ceil(S.museum.reduce((a, i) => a + i.v * 0.0005, 0));
const museum = () =>
  `<h2>Museum ${S.museum.length}/6</h2><small>Pemasukan ${$(hasil())} tiap 10 detik. Pamerkan barang Epik ke atas dari gudang.</small>` +
  S.museum
    .map(
      (i, j) =>
        `<div class="c row"><div>${tag(i)}</div>${btn("ambil:" + j, "Ambil", S.inv.length >= cap(), "s")}</div>`,
    )
    .join("");
setInterval(() => {
  if (S.museum.length) {
    const dapat = hasil();
    if (dapat > 0) {
      S.cash += dapat;
      simpan("museum");
      const ce = document.getElementById("cash"),
        we = document.getElementById("worth");
      if (ce) {
        ce.textContent = $(S.cash);
        ce.classList.remove("bump");
        void ce.offsetWidth;
        ce.classList.add("bump");
      }
      if (we) we.textContent = $(worth());
    }
  }
}, 10000);
