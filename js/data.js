/* DATA STATIS
 * Rarity, mutasi, gavel, perlengkapan, venue, upgrade, kendaraan,
 * event harian, misi harian, dan pencapaian. Semua angka tidak diubah.
 */

const R = [
  ["Rongsok", "#8a8f94", 1],
  ["Biasa", "#4f9d69", 2.5],
  ["Langka", "#2f7fd1", 6],
  ["Epik", "#8e5bd0", 15],
  ["Legendaris", "#e08a00", 40],
  ["Mitos", "#e0425a", 100],
];
const M = [
  ["Normal", 1, 70],
  ["Berdebu", 0.8, 12],
  ["Berkarat", 0.6, 8],
  ["Mengilap", 1.8, 5],
  ["Antik", 2.5, 2.6],
  ["Emas", 4, 1.5],
  ["Berlian", 10, 0.6],
  ["Pelangi", 20, 0.3],
  ["Basah", 0.9, 6],
  ["Retro", 1.5, 5],
  ["Perak", 3, 2],
  ["Beku", 5, 1],
  ["Terbakar", 9, 0.8],
  ["Listrik", 12, 0.6],
  ["Racun", 14, 0.5],
  ["Giok", 18, 0.4],
  ["Hantu", 30, 0.25],
  ["Galaksi", 50, 0.12],
  ["Void", 100, 0.05],
  ["Kristal", 8, 0.7],
  ["Platinum", 16, 0.4],
  ["Aurora", 40, 0.15],
  ["Naga", 60, 0.08],
  ["Abadi", 80, 0.06],
];
const GV = [
  ["Gavel Kayu", "#a9784f", [], 0],
  ["Gavel Perak", "#9fb0bb", [3, 10], 0.5],
  ["Gavel Giok", "#2f9e6e", [5, 15], 1.5],
  ["Gavel Es", "#3aa0d8", [11, 8], 1.5],
  ["Gavel Api", "#e0622a", [12, 13], 2.5],
  ["Gavel Arwah", "#8a63c9", [14, 16], 4],
  ["Gavel Kosmik", "#d6408f", [7, 17, 18], 8],
  ["Gavel Kristal", "#4fc3d9", [19, 20], 6],
  ["Gavel Naga", "#c0392b", [22, 12], 12],
  ["Gavel Abadi", "#e0b020", [23, 21, 18], 16],
];

const EQ = [
  ["Senter Tua", "mutasi", 0.1, 0],
  ["Sarung Tangan", "gavel", 0.1, 0],
  ["Dompet Lusuh", "koin", 0.1, 0],
  ["Kaca Pembesar", "langka", 0.1, 0],
  ["Helm Tambang", "mutasi", 0.25, 1],
  ["Detektor Logam", "koin", 0.3, 1],
  ["Peta Rahasia", "gavel", 0.3, 1],
  ["Kacamata Ahli", "langka", 0.25, 1],
  ["Cincin Hoki", "mutasi", 0.6, 2],
  ["Kompas Emas", "langka", 0.6, 2],
  ["Palu Leluhur", "gavel", 1, 3],
  ["Mahkota Hoki", "mutasi", 1.5, 3],
  ["Semanggi Empat Daun", "luck", 0.1, 1],
  ["Jimat Naga", "luck", 0.3, 3],
  ["Lentera Hoki", "luck", 0.5, 3],
  ["Palu Langit", "gavel", 0.5, 3],
];

const TK = [
  ["Biasa", "#4f9d69", 65],
  ["Langka", "#2f7fd1", 25],
  ["Epik", "#8e5bd0", 8.5],
  ["Legendaris", "#e08a00", 1.5],
];
const HJ = [3, 6, 15, 50];

const V = [
  [
    "📦",
    "Lapak Rongsok",
    0,
    20,
    8,
    [50, 32, 12, 5, 1, 0],
    "Panci Penyok,Koran Lama,Ban Bekas,Radio Rusak,Jam Weker,Celengan Jadul",
  ],
  [
    "🏚️",
    "Gudang Kota",
    1200,
    120,
    28,
    [38, 36, 17, 7, 1.7, 0.3],
    "Ember Cat,Kursi Rotan,Kipas Angin,Sepeda Lipat,Mesin Jahit,Konsol Retro,Gitar Vintage,Jukebox",
  ],
  [
    "⚓",
    "Pelabuhan",
    6000,
    600,
    110,
    [28, 35, 22, 11, 3, 1],
    "Jaring Robek,Pelampung,Kompas,Teropong,Helm Selam,Lonceng Kapal,Peta Kuno,Sextant Perak,Mutiara Hitam",
  ],
  [
    "🏛️",
    "Rumah Kolektor",
    25000,
    2500,
    420,
    [20, 32, 26, 15, 5, 2],
    "Bingkai Kayu,Cangkir Porselen,Patung Batu,Piringan Hitam,Kamera Analog,Keris Ukir,Jam Saku,Lukisan Tua,Biola Maestro,Telur Permata",
  ],
  [
    "✈️",
    "Hanggar Militer",
    100000,
    10000,
    1700,
    [14, 26, 30, 19, 8, 3],
    "Sepatu Lars,Peluit Komando,Ransel Tua,Teleskop Lapangan,Mesin Sandi,Jaket Pilot,Motor Perang,Baling-Baling,Medali Perak,Kotak Hitam,Jip Klasik,Prototipe Jet",
  ],
  [
    "💎",
    "Brankas Sultan",
    400000,
    40000,
    6500,
    [8, 20, 30, 25, 13, 4],
    "Koin Tembaga,Kipas Sutra,Guci Keramik,Permadani,Cincin Zamrud,Kalung Mutiara,Arloji Mewah,Pedang Emas,Singgasana Mini,Mobil Antik,Berlian Biru,Mahkota Raja,Meteorit,Peti Harta Karun",
  ],
].map(([e, n, need, start, base, w, l]) => ({
  e,
  n,
  need,
  start,
  base,
  w,
  l: l.split(","),
}));
"🚢 Kapal Karam Bahari,🛕 Kuil Hutan Rimba,🏜️ Makam Gurun Firaun,🤖 Pabrik Robot Mekanik,🏰 Kastil Tua Hantu,🏔️ Puncak Es Kutub,🌋 Kawah Api Vulkanik,🌙 Stasiun Bulan Lunar,🪐 Koloni Mars Merah,🌌 Gerbang Galaksi Kosmik"
  .split(",")
  .forEach((t, i) => {
    const [e, ...n] = t.split(" "),
      need = [1.5e6, 6e6, 3e7, 1.5e8, 8e8, 4e9, 2e10, 1e11, 6e11, 3e12][i];
    V.push({
      e,
      n: n.join(" "),
      need,
      start: need / 10,
      base: need / 60,
      w: [8, 20, 30, 25, 13, 4],
      l: [],
    });
  });
"Botol,Kaleng,Sendok,Sandal,Ember,Payung,Boneka,Setrika;Lemari,Kompor,Televisi,Telepon,Meja,Koper,Blender,Kamera;Jangkar,Tali,Dayung,Lentera,Tong,Kemudi,Kerang,Jala;Vas,Perangko,Arca,Wayang,Buku,Cermin,Gramofon,Liontin;Kompas,Granat Latih,Perisai,Bendera,Radar,Teropong,Lencana,Parasut;Takhta,Cawan,Gelang,Tombak,Lampu,Tasbih,Sabuk,Tiara;Meriam,Harpun,Guci,Peti,Jam Pasir,Trisula,Koin,Piala;Totem,Topeng,Sumpit,Gendang,Panah,Kalung Taring,Seruling,Patung Jaguar;Skarab,Sarkofagus,Papirus,Obelisk,Ankh,Mumi Kucing,Sfinks,Tongkat Ra;Gir,Sirkuit,Lengan Robot,Baterai,Chip,Drone,Reaktor,Sensor;Lilin,Lukisan,Zirah,Kunci,Peti Mati,Piano,Jubah,Bola Arwah;Fosil,Gading,Kereta Luncur,Kristal Es,Kapak Es,Tanduk,Jaket Bulu,Artefak Beku;Obsidian,Batu Lava,Belerang,Rubi Api,Palu Tempa,Telur Naga,Abu Keramat,Inti Magma;Debu Bulan,Helm Astronaut,Rover,Antena,Modul,Sarung Tangan Antariksa,Batu Kawah,Satelit;Pasir Merah,Bor,Kubah,Tabung Oksigen,Robot Tani,Inti Besi,Benih Mars,Suar;Nebula,Komet,Prisma,Portal,Pulsar,Kubus Waktu,Mahkota Bintang,Inti Galaksi"
  .split(";")
  .forEach((t, k) => {
    const asli = V[k].l,
      total = [32, 41, 30, 36, 44, 33, 39, 31, 45, 34, 38, 42, 30, 43, 35, 40][
        k
      ],
      l = [];
    for (const s of [
      "Usang",
      "Polos",
      "Berukir",
      "Perunggu",
      "Pusaka",
      "Agung",
    ])
      for (const n of t.split(",")) l.push(n + " " + s);
    l.length = total - asli.length;
    asli.forEach((n, j) =>
      l.splice(Math.floor(((j + 0.5) * total) / asli.length), 0, n),
    );
    V[k].l = l;
  });
const UP = [
  ["luck", "Latihan base luck", "+5% base luck", 1000, 20],
  ["truck", "Rak gudang", "Gudang +5 slot", 200, 12],
  ["deco", "Dekorasi toko", "Pembeli bayar +5%", 600, 12],
  ["staff", "Karyawan", "Isi etalase otomatis", 1500, 1],
  ["rak", "Etalase tambahan", "Pajangan +2", 300, 10],
  ["mata", "Mata jeli", "Lihat +1 barang saat lelang", 500, 6],
  ["hoki", "Jimat hoki", "Mutasi bagus lebih sering", 800, 12],
  ["kasir", "Kasir otomatis", "Terima tawaran minimal 90% nilai", 2000, 1],
];

const VH = [
  ["🛒", "Gerobak", 0, 0],
  ["🛵", "Motor bak", 1500, 6],
  ["🛻", "Pikap", 8000, 14],
  ["🚚", "Truk boks", 40000, 26],
  ["🚛", "Truk kontainer", 200000, 42],
  ["🚂", "Kereta barang", 5e6, 60],
  ["🚢", "Kapal kargo", 5e8, 90],
  ["✈️", "Pesawat kargo", 5e10, 130],
  ["🛰️", "Stasiun Orbit", 5e11, 170],
];
const EV = [
    "Pekan Mengilap: mutasi bagus ×2",
    "Festival Belanja: pembeli bayar +20%",
    "Diskon Lelang: harga awal −30%",
  ],
  ev = () => Math.floor(Date.now() / 864e5) % 3;
const MS = [
  ["menang", "Menangkan 3 lelang", 3],
  ["jual", "Jual 5 barang di etalase", 5],
  ["kirim", "Kirim 1 pesanan", 1],
];
const AC = [
  ["Lelang pertama", (s) => s.stat.menang >= 1, 100],
  ["Pedagang 50 penjualan", (s) => s.stat.jual >= 50, 3000],
  ["Pembobol 5 brankas", (s) => s.stat.brankas >= 5, 5000],
  ["Punya truk kontainer", (s) => s.veh >= 4, 20000],
  ["Toko level 5", (s) => s.rep >= 80, 10000],
  ["Juragan Orbit", (s) => s.veh >= 8, 5e8],
  ["Kolektor Berjaya", (s) => Object.keys(s.ach || {}).length >= 7, 1e7],
  ["Prestise Pertama", (s) => s.pres >= 1, 1e6],
  ["Penakluk Bos", (s) => s.bos >= 10, 2e7],
];
