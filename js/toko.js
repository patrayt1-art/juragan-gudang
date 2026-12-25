/* TOKO & ETALASE
 * Penjualan, pengecekan hadiah/pencapaian, pajang otomatis,
 * harga pasar per jam, event diskon berkala, dan tick pembeli etalase.
 */

function seedSlot(n) {
  let x = (Math.imul((n | 0) ^ 0x9e3779b9, 2654435761) >>> 0) || 1;
  x ^= x >>> 15;
  x = Math.imul(x, 2246822519) >>> 0;
  x ^= x >>> 13;
  x = Math.imul(x, 3266489917) >>> 0;
  x ^= x >>> 16;
  return x >>> 0;
}
// Harga pasar berubah tiap jam (0.85× – 1.30×)
function hargaPasar() {
  const slot = Math.floor(Date.now() / 3600000),
    x = seedSlot(slot) % 100;
  return 0.85 + (x / 100) * 0.45;
}
const sisaJam = () => 3600000 - (Date.now() % 3600000);
const EVENT_DISKON = [
  { id: "none", n: "Tanpa event diskon", d: "Harga normal." },
  { id: "gacha", n: "Diskon Gacha 20%", d: "Biaya gacha hemat 20% koin." },
  { id: "museum", n: "Diskon Museum 25%", d: "Biaya upgrade museum hemat 25%." },
  { id: "bengkel", n: "Diskon Bengkel 20%", d: "Biaya upgrade bengkel hemat 20%." },
];
// Event diskon berkala tiap 20 menit (deterministik, tetap jalan offline)
function eventDiskon() {
  const slot = Math.floor(Date.now() / 1200000),
    idx = seedSlot(slot + 77) % EVENT_DISKON.length,
    e = EVENT_DISKON[idx],
    sisa = 1200000 - (Date.now() % 1200000);
  return { ...e, sisa, menit: Math.max(1, Math.ceil(sisa / 60000)) };
}
function biayaUpgrade(id) {
  const up = UP.find((u) => u[0] == id);
  if (!up) return Infinity;
  const lv = S[id] || 0,
    d = eventDiskon().id === "bengkel" ? 0.8 : 1;
  return Math.round(up[3] * 4 ** lv * d);
}
function kartuPasar() {
  const p = hargaPasar(),
    pct = Math.round((p - 1) * 100),
    mnt = Math.max(1, Math.ceil(sisaJam() / 60000)),
    ev = eventDiskon();
  return (
    `<div class="c"><div class="row"><b>📈 Harga pasar: ${pct >= 0 ? "+" : ""}${pct}%</b><small>berganti tiap jam • ${mnt} mnt lagi</small></div><small>Pembeli etalase membayar ${pct >= 0 ? "lebih tinggi" : "lebih rendah"} ${Math.abs(pct)}% dari biasanya. Total bonus penjualanmu saat ini ×${(bonus() * p).toFixed(2)} (termasuk diskon event & tier).</small></div>` +
    `<div class="c"><div class="row"><b>🏷️ ${ev.id == "none" ? ev.n : ev.n}</b><small>${ev.id == "none" ? "acak tiap 20 menit" : "sisa " + ev.menit + " menit"}</small></div><small>${ev.d} Event berganti otomatis tiap 20 menit dan tetap dihitung saat offline.</small></div>`
  );
}

function kartuKas() {
  const log = Array.isArray(S.log) ? S.log : [];
  if (!log.length) return "";
  const masuk = log.filter((x) => x.v > 0).reduce((a, x) => a + x.v, 0),
    keluar = log.filter((x) => x.v < 0).reduce((a, x) => a + x.v, 0),
    bersih = masuk + keluar;
  return `<div class="c"><div class="row"><div><b>📒 Buku kas (${log.length} terbaru)</b><small>Masuk <span class="good">+${$(masuk)}</span> · Keluar <span class="warn">−${$(Math.abs(keluar))}</span> · Bersih <b class="${bersih >= 0 ? "good" : "warn"}">${bersih >= 0 ? "+" : "−"}${$(Math.abs(bersih))}</b></small></div>${btn("kasToggle", bukaKas ? "Tutup" : "Lihat", 0, "s")}</div>${
    bukaKas
      ? `<div class="kas-list">${log
          .map(
            (x) =>
              `<div class="row kas-row"><small>${esc(x.n)} · ${jamLokal(x.t)}</small><b class="${x.v >= 0 ? "good" : "warn"}">${x.v >= 0 ? "+" : "−"}${$(Math.abs(x.v))}</b></div>`,
          )
          .join("")}</div>`
      : ""
  }</div>`;
}

function sell(i, p) {
  if (!i || i.lk || i.s || i.palsu) {
    S.shelf = S.shelf.filter((x) => x !== i);
    return;
  }
  const got = Math.round(p);
  S.cash += got;
  S.shelf.splice(S.shelf.indexOf(i), 1);
  S.stat.jual++;
  S.rep++;
  catatKas("jual", "Etalase: " + name(i), got);
  sfx("sell");
  if (i.f) {
    const pen = Math.round(p / 2);
    S.cash -= pen;
    S.rep = Math.max(0, S.rep - 4);
    catatKas("komplain", "Komplain palsu: " + name(i), -pen);
    msg = `Pembeli komplain: ${name(i)} ternyata palsu. Setengah uang dikembalikan, reputasi turun.`;
    sfx("error");
  }
}
function cek() {
  AC.forEach(([n, f, c], j) => {
    if (!S.ach[j] && f(S)) {
      S.ach[j] = 1;
      S.cash += c;
      catatKas("ach", "Pencapaian: " + n, c);
      msg = `🏆 ${n}, hadiah ${$(c)}.`;
    }
  });
}
function isi() {
  S.inv.sort((a, b) => b.v - a.v);
  for (let j = 0; j < S.inv.length && S.shelf.length < slots();) {
    if (S.inv[j].s || S.inv[j].lk || S.inv[j].palsu) {
      j++;
      continue;
    }
    const i = S.inv.splice(j, 1)[0];
    S.shelf.push({ ...i, p: i.v });
  }
}

setInterval(() => {
  const actTag = document.activeElement?.tagName;
  const mengetik = actTag == "TEXTAREA" || actTag == "INPUT" || actTag == "SELECT";
  if (S.staff && S.inv.length && S.shelf.length < slots()) {
    isi();
    if (!A && !JUAL && !trip && !mengetik) render();
  }
  if (offer || !S.shelf.length || Math.random() < 0.3) return;
  const vip = lvl() > 1 && Math.random() < 0.08,
    i = any(S.shelf),
    will =
      i.v *
      (vip ? rnd(1.8, 2.8) : rnd(0.85, 1.5)) *
      bonus() *
      hargaPasar() *
      (kol()[1].includes(i.m) ? 1.4 : 1);
  if (vip && i.p <= will) {
    i.p = Math.round(will);
    msg = `⭐ Pembeli VIP membeli ${name(i)} seharga ${$(i.p)}.`;
    sell(i, i.p);
    infoToast(msg);
  } else if (i.p <= will) {
    msg = `Terjual: ${name(i)} seharga ${$(i.p)}.`;
    sell(i, i.p);
    infoToast(msg);
  } else if (i.p <= will * 1.35) {
    if (S.kasir && will >= i.v * 0.9) sell(i, will);
    else offer = { i, p: Math.round(will) };
  } else return;
  cek();
  if (!A && !JUAL && !trip && !mengetik) render();
}, 3000);
