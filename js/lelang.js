/* MESIN LELANG
 * Penyelesaian lelang, mulai lelang, dan tick timer lelang.
 */

function finish() {
  const x = A;
  A = null;
  loot = [];
  if (x.lead != "Kamu") {
    msg = x.lead
      ? `${x.lead} menang di ${$(x.bid)}.`
      : "Tidak ada yang menawar.";
    return render();
  }
  S.cash -= x.bid;
  S.koin += x.koin;
  const gav = x.items.filter((i) => i.g);
  gav.forEach((i) => {
    if (!S.palu.includes(i.g)) S.palu.push(i.g);
  });
  x.items = x.items.filter((i) => !i.g);
  const got = x.items.sort((a, b) => b.v - a.v),
    room = Math.max(0, cap() - S.inv.length);
  let baru = 0;
  S.stat.menang++;
  got.forEach((i) => {
    if (!i.b) return;
    const key = i.k + i.b;
    if (!S.idx[key]) {
      S.idx[key] = [];
      baru++;
    }
    if (!S.idx[key].includes(i.m)) S.idx[key].push(i.m);
  });
  const extra = got.slice(room).reduce((s, i) => s + i.v * 0.4, 0),
    total = got.reduce((s, i) => s + i.v, 0);
  catat(got, total - x.bid);
  if (x.bos) S.bos++;
  S.inv.push(...got.slice(0, room));
  S.cash += Math.round(extra);
  loot = got;
  buka(got);
  msg = `<b>Menang di ${$(x.bid)}.</b> Total isi ${$(total)}, ${total >= x.bid ? "untung" : "rugi"} ${$(Math.abs(total - x.bid))}. Entri Index baru: ${baru}. Koin +${x.koin}.${extra ? " Gudang penuh, sisanya dijual " + $(extra) + "." : ""}`;
  if (gav.length) {
    msg += ` <b>🔨 Kamu menemukan ${gav[0].n}!</b>`;
    render();
  }
  render();
  scrollTo(0, 0);
}

function mulai(k, pol) {
  const v = V[k],
    c = bisaLelang(k, pol);
  if (!c.cukup) {
    gv = 0;
    msg = "Lelang tidak dimulai: uang kurang untuk gavel dan tawaran awal.";
    render();
    peringatanDana(k, pol, c);
    return;
  }
  const fee = c.fee,
    awal = c.awal;
  S.cash -= fee;
  gv = c.g;
  const items = Array.from({ length: (3 + Math.random() * 4) | 0 }, () =>
    item(k),
  );
  if (pol == 2) {
    const m = any([5, 6, 7, 15, 16]);
    items.push({
      k,
      b: v.l.at(-1),
      r: 5,
      m,
      v: Math.round(v.base * R[5][2] * M[m][1]),
    });
  }
  if (pol == 1)
    items.forEach((i) => {
      i.v *= 3;
      if (Math.random() < 0.35) i.f = 1;
    });
  if (Math.random() < 0.15)
    items.push({ k, n: "Brankas Terkunci", s: 1, r: 3, m: 0, v: v.base * 8 });
  const cari = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(
    (n) => !S.palu.includes(n) && k >= [0, 0, 1, 2, 4, 6, 8, 9, 11, 13][n],
  );
  if (cari.length && Math.random() < 0.15 * (1 + buff("gavel")) * luck()) {
    const n = any(cari);
    items.push({ k, n: GV[n][0], g: n, r: 4, m: 0, v: v.base * 3 });
  }
  const total = items.reduce((s, i) => s + i.v, 0);
  A = {
    koin: Math.round((2 + Math.random() * 4 + k) * (1 + buff("koin"))),
    g: gv,
    v:
      pol == 2
        ? { e: "👹", n: "Lelang Bos" }
        : pol
          ? { e: "🚓", n: "Lelang Polisi" }
          : v,
    items,
    bid: awal,
    lead: null,
    t: 50,
    rivals: [
      ["Bang Jago", "nekat, berani mahal", 0.7, 1.25, 1.1],
      ["Bu Sari", "pelit, cepat menyerah", 0.35, 0.7, 1.1],
      ["Koh Aming", "suka menggertak", 0.5, 1.05, 1.35],
    ].map(([n, s, lo, hi, j]) => ({ n, s, j, max: total * rnd(lo, hi) })),
  };
  A.max = A.bid * 4;
  A.rivals.forEach((r) => (r.max *= 1.15));
  if (pol == 2) {
    A.bos = 1;
    A.koin += 20;
    A.rivals.forEach((r) => (r.max *= 1.25));
    S.bosT = Date.now() + 3e5;
  }
  gv = 0;
}
setInterval(() => {
  if (trip) {
    trip.t++;
    const q = (trip.t / trip.d) * 100,
      b = document.getElementById("jalan"),
      r = document.getElementById("road");
    if (b) {
      b.style.width = q + "%";
      r.style.textAlign = q < 33 ? "right" : q < 66 ? "center" : "left";
    }
    if (q >= 100) {
      const x = trip;
      trip = null;
      mulai(x.k, x.p);
      render();
    }
    return;
  }
  if (!A) return;
  A.t--;
  const p = price(1.1),
    c = A.rivals.filter((r) => r.n != A.lead && r.max >= p);
  if (c.length && A.t < 45 && Math.random() < (A.t < 12 ? 0.2 : 0.09)) {
    const r = any(c);
    A.bid = Math.min(price(r.j), Math.floor(r.max));
    A.lead = r.n;
    A.t = 50;
    bunyi(150);
    render();
  }
  if (A.on && A.lead != "Kamu" && A.t < 30) {
    const q = price(1.1);
    if (q <= Math.min(A.max, S.cash)) {
      A.bid = q;
      A.lead = "Kamu";
      A.t = 50;
      bunyi(330);
      render();
    }
  }
  if (A.t <= 0) return finish();
  const b = document.getElementById("t");
  if (b) b.style.width = A.t * 2 + "%";
}, 100);
