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
  ["Kurator Museum", () => (S.musLv || 0) >= 3, 2e10],
  ["Tiga Menit Kilat", () => (S.stat.cepat || 0) >= 3, 5e10],
  ["Juara Akhir Pekan", () => (S.stat.pekan || 0) >= 1, 1e11],
  ["Menangi Bidding War", () => (S.stat.war || 0) >= 1, 2e11],
  ["Kolektor 5 Set Lengkap", () => SETS.filter(lengkap).length >= 5, 5e11],
  ["Takhta Prestise 3", () => (S.pres || 0) >= 3, 1e12],
];
const cerita = () => {
  const c = CR[S.bab];
  return c
    ? `<div class="c row"><div><b>📖 Bab ${S.bab + 1}: ${c[0]}</b><small>Hadiah ${$(c[2])}</small></div>${btn("bab", "Klaim", !c[1]())}</div>`
    : '<div class="c">👑 Semua bab cerita selesai.</div>';
};
const lolos = (i) => {
  if (fr >= 0 && i.r != fr) return false;
  if (fm && !(i.m > 0)) return false;
  const q = (cariInv || "").trim().toLowerCase();
  if (q && !name(i).toLowerCase().includes(q)) return false;
  return true;
};
const daftarInvTersortir = () => {
  const arr = S.inv.map((i, idx) => ({ i, idx })).filter((x) => lolos(x.i));
  if (urutInv === "nilai_hi") arr.sort((a, b) => b.i.v - a.i.v);
  else if (urutInv === "nilai_lo") arr.sort((a, b) => a.i.v - b.i.v);
  else if (urutInv === "rarity") arr.sort((a, b) => b.i.r - a.i.r || b.i.v - a.i.v);
  else if (urutInv === "mutasi") arr.sort((a, b) => M[b.i.m][1] - M[a.i.m][1] || b.i.v - a.i.v);
  return arr;
};
const filter = () =>
  `<div class="inv-tools"><input id="cariInv" type="search" placeholder="Cari barang di gudang…" aria-label="Cari barang di gudang" value="${esc(cariInv)}"><select id="urutInv" aria-label="Urutkan gudang">${[
    ["baru", "Terbaru"],
    ["nilai_hi", "Nilai ↓"],
    ["nilai_lo", "Nilai ↑"],
    ["rarity", "Rarity ↓"],
    ["mutasi", "Mutasi ↓"],
  ]
    .map(([v, lb]) => `<option value="${v}"${urutInv === v ? " selected" : ""}>${lb}</option>`)
    .join("")}</select></div>` +
  `<div class="row" style="justify-content:flex-start;margin:6px 0">${btn("fr:-1", "Semua", 0, fr < 0 ? "" : "s")}${R.map((r, n) => btn("fr:" + n, r[0], 0, fr == n ? "" : "s")).join("")}${btn("fm", fm ? "✔ Hanya mutasi" : "Hanya mutasi", 0, fm ? "" : "s")}</div>`;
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
const kartuSkill = () => {
  const poin = skillPoin();
  return `<h2>Skill Prestise (${poin} poin tersedia)</h2><div class="c"><small>Setiap prestise memberi <b>+1 poin skill permanen</b>. Poin tersimpan meski mulai ulang.</small><div class="skill-grid">${SKILL_TREE.map(
    (sk) => {
      const lv = skillLv(sk.id);
      return `<div class="skill-item"><div><b>${sk.ic} ${sk.n}</b> <small>Lv ${lv}/${sk.max}</small><small>${sk.d}</small></div>${btn("skill:" + sk.id, lv >= sk.max ? "Maks" : "+1", lv >= sk.max || poin <= 0, lv >= sk.max ? "s" : "")}</div>`;
    },
  ).join("")}</div></div>`;
};
function tantanganHarian() {
  const d = new Date(),
    seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(),
    vk = seedSlot(seed + 11) % Math.min(6, V.length),
    mk = 1 + (seedSlot(seed + 29) % (M.length - 1)),
    kodeT = "JG-" + seed + "-" + vk + "-" + mk;
  return { kodeT, v: V[vk], m: M[mk] };
}
function kartuSkorTeks() {
  const th = tantanganHarian(),
    idxL = V.filter((v, k) => found(k) == v.l.length).length;
  return `🔨 Juragan Gudang\nSkor: ${skorPemain()} | Net Worth: ${$(worth())}\nPrestise: ${S.pres}× (${tierPrestise().n}) | Menang: ${S.stat.menang}\nIndex: ${idxL}/${V.length} venue lengkap | Museum Lv ${S.musLv || 0}\nTantangan: ${th.kodeT} (${th.v.n} · ${th.m[0]})`;
}
const papanRekor = () => {
  const lb = bacaRekorLokal(),
    th = tantanganHarian();
  return (
    `<h2>Papan rekor lokal & tantangan</h2><div class="c"><div class="row"><div><b>Skor kamu sekarang: ${skorPemain()}</b><small>Tantangan hari ini: <b>${th.kodeT}</b> — ${th.v.e} ${th.v.n}, mutasi ${th.m[0]}.</small></div><div class="row">${btn("rekor", "Simpan skor", 0, "s")}${btn("salinSkor", "Salin kartu skor", 0, "s")}</div></div>` +
    (lb.length
      ? lb
          .map(
            (x, j) =>
              `<div class="row"><small>#${j + 1} • ${waktuLokal(x.t)} • Prestise ${x.pres} • Index ${x.idx} venue • ${x.alasan || "-"}</small><b>${x.skor} <small>(${$(x.worth)})</small></b></div>`,
          )
          .join("")
      : "<small>Belum ada rekor. Skor otomatis tercatat saat prestise/reset, atau tekan Simpan skor.</small>") +
    "</div>"
  );
};
const statistik = () =>
  `<h2>Statistik</h2><div class="c">${[
    ["Barang termahal", S.rec.topN + " (" + $(S.rec.top) + ")"],
    ["Mutasi tertinggi", S.rec.mutN],
    [
      "Untung/rugi lelang",
      (S.rec.untung < 0 ? "−" : "+") + $(Math.abs(S.rec.untung)),
    ],
    ["Lelang dimenangkan", S.stat.menang],
    ["Lelang cepat dimenangkan", S.stat.cepat || 0],
    ["Lelang akhir pekan dimenangkan", S.stat.pekan || 0],
    ["Bidding war dimenangkan", S.stat.war || 0],
    ["Bos dikalahkan", S.bos],
    ["Barang terjual di etalase", S.stat.jual],
    ["Brankas dibuka", S.stat.brankas || 0],
    ["Index venue lengkap", V.filter((v, k) => found(k) == v.l.length).length + "/" + V.length],
    ["Museum", "Lv " + (S.musLv || 0) + " • " + S.museum.length + "/" + museumCap() + " barang"],
    ["Tier prestise", S.pres + "× • " + tierPrestise().n],
    ["Skor pemain", skorPemain()],
  ]
    .map(([n, v]) => `<div class="row"><small>${n}</small><b>${v}</b></div>`)
    .join("")}</div>`;
const kartuPrestise = () => {
  const tp = tierPrestise(),
    w = worth(),
    tgt = target();
  return (
    `<div class="c"><div class="row"><div><b>👑 Prestise ${S.pres} — ${tp.n}</b><small>Skor pemain: ${skorPemain()} · Poin skill: ${skillPoin()}</small></div>${btn("prestige", "Prestige", w < tgt)}</div><small>Bonus jual total +${Math.round(((1 + 0.25 * S.pres) * jualTierMu() - 1) * 100)}%, bonus luck tier +${Math.round(luckTier() * 100)}%, museum tier ×${museumTierMu().toFixed(2)}. Target kekayaan prestise berikutnya ${$(tgt)} (sekarang ${$(w)}). ${tp.next ? "Tier berikutnya: <b>" + tp.next.n + "</b> (" + tp.next.min + "× prestise) — " + tp.next.d : "Sudah di tier tertinggi saat ini."}</small>${meter(Math.min(100, (w / tgt) * 100))}<small>Prestise mengulang uang ke $300 dan memberi +1 poin skill, tetapi Index, pencapaian, gavel, kendaraan, perlengkapan, koin, rekor, bab cerita, level museum, skill, dan preferensi tetap.</small></div>` +
    `<div class="c"><b>Tingkatan prestise</b>${TIER_PRESTISE.map((t) => `<div class="row"><small>${t.min === 0 ? "Tanpa prestise" : t.min + "× prestise"} • ${t.n} — ${t.d}</small>${(S.pres || 0) >= t.min ? "<small>✔</small>" : ""}</div>`).join("")}</div>` +
    kartuSkill()
  );
};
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
