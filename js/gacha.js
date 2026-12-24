/* GACHA & PERLENGKAPAN
 * Hitungan luck, kartu luck, efek perlengkapan terpasang,
 * pemutaran gacha, dan tampilan gacha/perlengkapan.
 */

const rincian = () => [
  ["Dasar", 1],
  ["Latihan", 0.05 * S.luck],
  ["Perlengkapan", buff("luck")],
  ["Index lengkap", 0.05 * V.filter((v, k) => found(k) == v.l.length).length],
  ["Prestige", 0.2 * S.pres],
  ["Bab cerita", 0.02 * S.bab],
  ["Ramuan", Date.now() < S.potT ? 0.5 : 0],
];
const luck = () => rincian().reduce((a, x) => a + x[1], 0);
const kartuLuck = () =>
  `<div class="c luck"><div class="row"><b>🍀 Base Luck ×${luck().toFixed(2)}</b>${btn("ramuan", Date.now() < S.potT ? "Ramuan aktif" : "Ramuan +50% (15 koin)", S.koin < 15 || Date.now() < S.potT)}</div><small>${rincian()
    .slice(1)
    .map((x) => x[0] + " +" + Math.round(x[1] * 100) + "%")
    .join(
      ", ",
    )}</small><small>Menaikkan peluang barang Langka ke atas, mutasi bernilai, dan gavel. Cara menambah: Latihan di Upgrade, jimat dari Gacha, lengkapi Index, selesaikan bab cerita, prestige, atau minum ramuan (5 menit).</small></div>`;

const efek = (j) => EQ[j][2] * (1 + 0.25 * ((S.eq[j] || 1) - 1));
const buff = (t) =>
  S.pakai.reduce((a, j) => a + (EQ[j][1] == t ? efek(j) : 0), 0);
const ket = (j) => `+${Math.round(efek(j) * 100)}% peluang ${EQ[j][1]}`;
function putar(n) {
  const dapat = [];
  while (n--) {
    const t = pick(TK.map((x) => x[2])),
      j = any(EQ.map((e, i) => i).filter((i) => EQ[i][3] == t));
    if (S.eq[j] >= 10) {
      S.koin += 5;
      dapat.push(EQ[j][0] + " (maks, +5 koin)");
    } else {
      S.eq[j] = (S.eq[j] || 0) + 1;
      dapat.push(EQ[j][0] + " Lv" + S.eq[j]);
      if (S.pakai.length < 3 && !S.pakai.includes(j)) S.pakai.push(j);
    }
  }
  bunyi(700, 0.2);
  msg = "Dapat: " + dapat.join(", ") + ".";
}
const gacha = () =>
  `<div class="c"><b>🎰 Gacha perlengkapan</b><small>Koin kamu: 🪙 ${S.koin}. Peluang: ${TK.map((t) => t[0] + " " + t[2] + "%").join(", ")}. Barang kembar naik level (maks 10).</small><div class="row">${btn("gacha:1", "1× (10 koin)", S.koin < 10)}${btn("gacha:10", "10× (90 koin)", S.koin < 90)}</div></div><h2>Terpasang ${S.pakai.length}/3</h2>` +
  (EQ.map((e, j) =>
    S.eq[j]
      ? `<div class="c row" style="border-left:6px solid ${TK[e[3]][1]}"><div><b>${e[0]} Lv${S.eq[j]}</b><small>${TK[e[3]][0]}, ${ket(j)}</small></div>${btn("pasang:" + j, S.pakai.includes(j) ? "Lepas" : "Pasang", !S.pakai.includes(j) && S.pakai.length >= 3, S.pakai.includes(j) ? "" : "s")}${btn("jualeq:" + j, yk == j ? "Yakin jual?" : "Jual 1 lv (🪙" + HJ[e[3]] + ")", 0, "s")}</div>`
      : "",
  ).join("") ||
    "<small>Belum punya perlengkapan. Menangkan lelang untuk mengumpulkan koin.</small>");
const isiGavel = (g) =>
  GV[g][2].length
    ? GV[g][2].map((j) => M[j][0] + " ×" + M[j][1]).join(", ") +
      " jadi 10× lebih sering"
    : "Tanpa bonus mutasi";
