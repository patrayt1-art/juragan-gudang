/* MUSEUM & SET KOLEKSI
 * Daftar set koleksi, status lengkap, upgrade museum (kapasitas, tiket,
 * bonus set lengkap), pemasukan museum, dan tick pemasukan tiap 10 detik.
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
  ["Penjelajah Alien", ["16Piring Logam", "16Lampu Ion", "16Inti Bintang"]],
  ["Ahli Alkimia", ["17Elixir Merah", "17Elixir Emas", "17Batu Filosof"]],
  ["Bangsawan Naga", ["18Sisik Naga", "18Mahkota Naga", "18Inti Naga"]],
  ["Penjaga Waktu", ["19Jam Kosmik", "19Inti Waktu", "19Kunci Keabadian"]],
  ["Pelaut Meteor", ["20Batu Meteor", "20Pedang Meteor", "20Inti Supernova"]],
  ["Penguasa Dimensi", ["21Inti Singularitas", "22Kunci Multiverse", "23Takhta Pencipta"]],
];
const lengkap = (s) => s[1].every((k) => S.idx[k]);
const museumCap = () => 6 + (S.musLv || 0);
const museumTiket = () => 1 + 0.12 * (S.musLv || 0);
const museumSetLengkap = () => SETS.filter(lengkap).length;
const museumSetBonus = () => 0.05 * museumSetLengkap();
const museumSkillMu = () => 1 + 0.15 * skillLv("kurator");
const biayaMuseum = () =>
  Math.round(
    2500 * 4 ** (S.musLv || 0) * (eventDiskon().id === "museum" ? 0.75 : 1),
  );
const sets = () =>
  "<h2>Set koleksi (" +
  museumSetLengkap() +
  "/" +
  SETS.length +
  " lengkap)</h2>" +
  SETS.map(
    (s) =>
      `<div class="c"><b>${lengkap(s) ? "✅" : "⬜"} Set ${s[0]}</b><small>${s[1].map((k) => {
        const m = k.match(/^\d+/),
          vi = m ? +m[0] : 0,
          nm = k.slice(m ? m[0].length : 0);
        return (S.idx[k] ? "✔ " : "") + nm + " (" + (V[vi]?.n || "-") + ")";
      }).join(", ")}. Jika lengkap: bonus jual +8% dan pemasukan museum +5%.</small></div>`,
  ).join("");
const hasil = () => {
  const dasar = Math.ceil(S.museum.reduce((a, i) => a + i.v * 0.0005, 0));
  if (!dasar) return 0;
  return Math.max(
    1,
    Math.round(
      dasar *
        museumTiket() *
        museumTierMu() *
        museumSkillMu() *
        (1 + museumSetBonus()),
    ),
  );
};
const museum = () => {
  const lv = S.musLv || 0,
    max = 10,
    ev = eventDiskon(),
    biaya = biayaMuseum();
  return (
    `<h2>Museum Lv ${lv} · ${S.museum.length}/${museumCap()}</h2><small>Pemasukan ${$(hasil())} tiap 10 detik (tiket ×${museumTiket().toFixed(2)}, tier prestise ×${museumTierMu().toFixed(2)}, bonus ${museumSetLengkap()}/${SETS.length} set lengkap +${Math.round(museumSetBonus() * 100)}%). Pamerkan barang Epik ke atas dari gudang.</small>` +
    `<div class="c"><div class="row"><div><b>🏛️ Upgrade museum Lv ${lv}/${max}</b><small>Tiap level: kapasitas +1 (kini ${museumCap()}), tiket +12% (kini ×${museumTiket().toFixed(2)}). Tiap set koleksi lengkap: +5% pemasukan museum.${ev.id === "museum" ? " 🏷️ Diskon museum 25% aktif (sisa " + ev.menit + " mnt)!" : ""}</small></div>${btn("upmus", lv >= max ? "Maks" : "Upgrade " + $(biaya), lv >= max || S.cash < biaya)}</div></div>` +
    (S.museum
      .map(
        (i, j) =>
          `<div class="c row"><div>${tag(i)}</div>${btn("ambil:" + j, "Ambil", S.inv.length >= cap(), "s")}</div>`,
      )
      .join("") || "<small>Museum kosong. Pilih barang Epik+ di gudang lalu tekan Pamerkan.</small>")
  );
};
setInterval(() => {
  if (S.museum.length) {
    const dapat = hasil();
    if (dapat > 0) {
      S.cash += dapat;
      simpan("museum");
      animasiKe(S.cash, worth());
    }
  }
}, 10000);
