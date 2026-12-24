/* TOKO & ETALASE
 * Penjualan, pengecekan hadiah/pencapaian, pajang otomatis,
 * dan tick pembeli etalase.
 */

function sell(i, p) {
  if (!i || i.lk || i.s || i.palsu) {
    S.shelf = S.shelf.filter((x) => x !== i);
    return;
  }
  S.cash += Math.round(p);
  S.shelf.splice(S.shelf.indexOf(i), 1);
  S.stat.jual++;
  S.rep++;
  if (i.f) {
    S.cash -= Math.round(p / 2);
    S.rep = Math.max(0, S.rep - 4);
    msg = `Pembeli komplain: ${name(i)} ternyata palsu. Setengah uang dikembalikan, reputasi turun.`;
  }
}
function cek() {
  AC.forEach(([n, f, c], j) => {
    if (!S.ach[j] && f(S)) {
      S.ach[j] = 1;
      S.cash += c;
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
  if (S.staff && S.inv.length && S.shelf.length < slots()) {
    isi();
    if (!A && !trip) render();
  }
  if (offer || !S.shelf.length || Math.random() < 0.3) return;
  const vip = lvl() > 1 && Math.random() < 0.08,
    i = any(S.shelf),
    will =
      i.v *
      (vip ? rnd(1.8, 2.8) : rnd(0.85, 1.5)) *
      bonus() *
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
  if (!A && !trip && document.activeElement?.tagName != "TEXTAREA") render();
}, 3000);
