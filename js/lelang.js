/* MESIN LELANG
 * Penyelesaian lelang, mulai lelang (biasa/cepat/akhir pekan/polisi/bos),
 * bidding war antar rival, dan tick timer lelang.
 */

const akhirPekan = () => {
  const d = new Date().getDay();
  return d === 0 || d === 6;
};
const MODE_LELANG = {
  normal: {
    n: "Lelang Biasa",
    dur: 50000,
    koin: 1,
    val: 1,
    mut: 0,
    minR: 0,
    jamin: 0,
    extra: 0,
    minItems: 3,
    maxItems: 6,
    war: 0.18,
    bonus: 0,
    info: "",
  },
  cepat: {
    n: "Lelang Cepat",
    dur: 20000,
    koin: 2,
    val: 1.35,
    mut: 0.15,
    minR: 0,
    jamin: 0,
    extra: 0,
    minItems: 3,
    maxItems: 5,
    war: 0.45,
    bonus: 0.15,
    info: "⚡ Timer 20 detik, nilai barang ×1.35, koin ×2, bonus tunai +15% dari nilai isi.",
  },
  pekan: {
    n: "Lelang Akhir Pekan",
    dur: 30000,
    koin: 2,
    val: 1.25,
    mut: 0.8,
    minR: 2,
    jamin: 1,
    extra: 2,
    minItems: 4,
    maxItems: 5,
    war: 0.55,
    bonus: 0.1,
    info: "🎉 Hanya Sabtu–Minggu: 1 barang dijamin Langka+, +2 barang, 1 barang Epik+, nilai ×1.25, koin ×2, bonus tunai +10%.",
  },
  polisi: {
    n: "Lelang Polisi",
    dur: 45000,
    koin: 1,
    val: 1,
    mut: 0,
    minR: 0,
    jamin: 0,
    extra: 0,
    minItems: 3,
    maxItems: 6,
    war: 0.3,
    bonus: 0,
    info: "🚓 Berisiko: nilai barang ×3, tapi banyak barang palsu.",
  },
  bos: {
    n: "Lelang Bos",
    dur: 50000,
    koin: 1,
    val: 1,
    mut: 0,
    minR: 0,
    jamin: 0,
    extra: 0,
    minItems: 3,
    maxItems: 6,
    war: 0.35,
    bonus: 0,
    info: "👹 Lelang Bos: 1 barang Mitos, +20 koin, rival lebih nekat.",
  },
};

function rivalBid(r, batas = Infinity) {
  if (!A || !r || Date.now() < (A.freezeT || 0)) return false;
  const p = Math.min(price(r.j), Math.floor(r.max), batas);
  if (p <= A.bid) return false;
  const naik = p - A.bid;
  A.bid = p;
  A.lead = r.n;
  A.balas = 0;
  A.lastRival = r;
  r.last = naik;
  r.lastT = Date.now();
  A.t = A.tMax;
  if (A.war?.active) {
    A.war.log.push({ who: r.n, bid: p });
    if (A.war.log.length > 6) A.war.log.shift();
  }
  sfx("rival");
  render();
  return true;
}

const JEDA_BALAS = 900; // ms: rival diberi kesempatan menawar setelah tawaran pemain

// ---- Titip Lelang (Lelang Balik: jual barang ke rival AI) ----
function mulaiJual(j) {
  const i = S.inv[j];
  if (!i || i.lk || i.s || i.palsu || i.r < 2) return false;
  S.inv.splice(j, 1);
  const multPasar = bonus() * hargaPasar() * (kol()[1].includes(i.m) ? 1.2 : 1);
  const nilaiDasar = i.v * Math.max(1, multPasar * 0.75);
  const acak = [...RIVAL_POOL].sort(() => Math.random() - 0.5).slice(0, 3);
  JUAL = {
    item: i,
    bid: Math.max(1, Math.round(i.v * 0.65)),
    lead: null,
    t: 14000,
    tMax: 14000,
    log: [],
    rivals: acak.map(([n, s, lo, hi]) => ({
      n,
      s,
      max: Math.round(nilaiDasar * rnd(lo + 0.35, hi + 0.55)),
    })),
  };
  msg = `📣 Titip lelang dibuka untuk ${name(i)}!`;
  sfx("bid");
  return true;
}
function selesaiJual(terima = true) {
  if (!JUAL) return;
  const x = JUAL;
  JUAL = null;
  if (!terima || !x.lead) {
    S.inv.unshift(x.item);
    msg = terima
      ? `Tidak ada penawar untuk ${name(x.item)}, barang kembali ke gudang.`
      : `Titip lelang ${name(x.item)} dibatalkan, barang kembali ke gudang.`;
    return;
  }
  if (x.item.f) {
    const net = Math.round(x.bid * 0.25);
    S.cash += net;
    S.rep = Math.max(0, S.rep - 4);
    catatKas("komplain", "Titip lelang palsu: " + name(x.item), net);
    msg = `⚠ Pembeli sadar ${name(x.item)} palsu! Hanya dibayar ${$(net)}, reputasi turun.`;
    sfx("error");
    return;
  }
  S.cash += x.bid;
  S.stat.jual++;
  S.rep += 2;
  catatKas("titip", "Titip lelang: " + name(x.item), x.bid);
  sfx("win");
  msg = `🎉 ${x.lead} memenangkan ${name(x.item)} seharga ${$(x.bid)}!`;
}

// Rival masih sanggup menawar di atas tawaran pemain saat ini?
function rivalMasihBisa(r) {
  return (
    !!A &&
    !!r &&
    r.n != A.lead &&
    Math.min(price(r.j), Math.floor(r.max)) > A.bid
  );
}

// Dipanggil tiap pemain jadi pemimpin tawaran (Tawar, Gertak, atau otomatis).
// Tanpa rival yang sanggup menawar lagi, lelang langsung selesai dan pemain menang.
function pemainMemimpin() {
  if (!A || A.lead != "Kamu") return false;
  A.balas = 0;
  if (!A.rivals.some(rivalMasihBisa)) {
    A.instan = 1;
    finish();
    return true;
  }
  A.balas = Date.now() + JEDA_BALAS;
  return false;
}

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
  if (x.mode === "cepat") S.stat.cepat++;
  if (x.mode === "pekan") S.stat.pekan++;
  if (x.war?.active) S.stat.war++;
  got.forEach((i) => {
    if (!i.b) return;
    const key = i.k + i.b;
    if (!S.idx[key]) {
      S.idx[key] = [];
      baru++;
    }
    if (!S.idx[key].includes(i.m)) S.idx[key].push(i.m);
  });
  const extra = Math.round(got.slice(room).reduce((s, i) => s + i.v * 0.4, 0)),
    total = got.reduce((s, i) => s + i.v, 0),
    bonus = x.bonus || 0;
  catat(got, total - x.bid + bonus);
  if (x.bos) S.bos++;
  S.inv.push(...got.slice(0, room));
  S.cash += extra + bonus;
  catatKas("lelang", "Menang " + x.v.n, -x.bid);
  if (bonus > 0) catatKas("bonus", "Bonus " + MODE_LELANG[x.mode]?.n, bonus);
  if (extra > 0) catatKas("jual", "Gudang penuh (jual otomatis)", extra);
  loot = got;
  buka(got);
  if (!got.some((i) => i.r == 5)) sfx("win");
  msg = `<b>Menang di ${$(x.bid)}.</b>${x.instan ? " <b>⚡ Langsung menang: tidak ada rival yang menawar lagi.</b>" : ""} Total isi ${$(total)}, ${total + bonus >= x.bid ? "untung" : "rugi"} ${$(Math.abs(total + bonus - x.bid))}. Entri Index baru: ${baru}. Koin +${x.koin}.${bonus ? " Bonus mode +" + $(bonus) + "." : ""}${x.war?.active ? " ⚔️ Menangi bidding war!" : ""}${extra ? " Gudang penuh, sisanya dijual " + $(extra) + "." : ""}`;
  if (gav.length) {
    msg += ` <b>🔨 Kamu menemukan ${gav[0].n}!</b>`;
    render();
  }
  render();
  scrollTo(0, 0);
}

function mulai(k, pol = 0, mode) {
  const v = V[k],
    c = bisaLelang(k, pol);
  if (!c.cukup) {
    gv = 0;
    msg = "Lelang tidak dimulai: uang kurang untuk gavel dan tawaran awal.";
    render();
    peringatanDana(k, pol, c);
    return;
  }
  const mKey = mode || (pol == 2 ? "bos" : pol == 1 ? "polisi" : "normal"),
    M0 = MODE_LELANG[mKey] || MODE_LELANG.normal;
  const fee = c.fee,
    awal = c.awal;
  S.cash -= fee;
  if (fee > 0) catatKas("gavel", "Sewa " + GV[c.g][0], -fee);
  gv = c.g;
  const jml =
    M0.minItems +
    Math.floor(Math.random() * (M0.maxItems - M0.minItems + 1));
  const items = Array.from({ length: jml }, (_, idx) =>
    item(k, idx === 0 ? M0.minR : 0, M0.mut),
  );
  for (let i = 0; i < M0.extra; i++) items.push(item(k, 0, M0.mut));
  if (M0.jamin) items.push(item(k, 3, 1.2));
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
  // nilai & mutasi khusus mode
  items.forEach((i) => {
    if (M0.val !== 1) i.v = Math.max(2, Math.round(i.v * M0.val));
  });
  if (Math.random() < 0.15)
    items.push({ k, n: "Brankas Terkunci", s: 1, r: 3, m: 0, v: v.base * 8 });
  const cari = Array.from({ length: GV.length }, (_, n) => n).filter(
    (n) =>
      n > 0 &&
      !S.palu.includes(n) &&
      k >= (MIN_VENUE_GAVEL[n] ?? 1e9),
  );
  if (cari.length && Math.random() < 0.15 * (1 + buff("gavel")) * luck()) {
    const n = any(cari);
    items.push({ k, n: GV[n][0], g: n, r: 4, m: 0, v: v.base * 3 });
  }
  const total = items.reduce((s, i) => s + i.v, 0);
  const rivals = [...RIVAL_POOL]
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
    .map(([n, s, lo, hi, j]) => ({ n, s, j, max: total * rnd(lo, hi) }));
  rivals.forEach((r) => (r.max *= 1.15));
  const warAktif = Math.random() < M0.war;
  if (warAktif) rivals.forEach((r) => (r.max *= 1.2));
  A = {
    koin: Math.round(
      (2 + Math.random() * 4 + k) * (1 + buff("koin")) * M0.koin,
    ),
    g: gv,
    v:
      pol == 2
        ? { e: "👹", n: "Lelang Bos" }
        : pol
          ? { e: "🚓", n: "Lelang Polisi" }
          : v,
    items,
    bid: awal,
    awal,
    lead: null,
    balas: 0,
    instan: 0,
    intip: 0,
    beku: 0,
    freezeT: 0,
    t: M0.dur,
    tMax: M0.dur,
    mode: mKey,
    bonus: Math.round(total * M0.bonus),
    rivals,
    war: warAktif
      ? {
          active: true,
          target: Math.round(total * rnd(1.08, 1.3)),
          log: [{ who: "⚔️ Bidding war dimulai!", bid: 0, war: true }],
        }
      : { active: false, target: 0, log: [] },
    lastRival: null,
  };
  A.max = A.bid * 4;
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
      b.style.width = Math.min(100, q) + "%";
      r.style.textAlign = q < 33 ? "right" : q < 66 ? "center" : "left";
    }
    if (q >= 100) {
      const x = trip;
      trip = null;
      mulai(x.k, x.p, x.mode);
      render();
    }
    return;
  }
  // Tick Titip Lelang (Lelang Balik)
  if (JUAL) {
    JUAL.t -= 100;
    const calon = JUAL.rivals.filter((r) => r.n !== JUAL.lead && r.max > JUAL.bid);
    if (calon.length && Math.random() < 0.08) {
      const r = any(calon),
        step = Math.max(1, Math.round(JUAL.bid * rnd(0.08, 0.16))),
        baru = Math.min(r.max, JUAL.bid + step);
      if (baru > JUAL.bid) {
        JUAL.bid = baru;
        JUAL.lead = r.n;
        JUAL.t = Math.min(JUAL.tMax, JUAL.t + 2200);
        JUAL.log.unshift({ who: r.n, bid: baru });
        if (JUAL.log.length > 5) JUAL.log.length = 5;
        sfx("rival");
        render();
        return;
      }
    }
    if (JUAL.t <= 0) {
      selesaiJual(true);
      infoToast(msg);
      render();
      return;
    }
    const bj = document.getElementById("tj"),
      tj = document.getElementById("timerJual");
    if (bj) bj.style.width = Math.max(0, Math.min(100, (JUAL.t / JUAL.tMax) * 100)) + "%";
    if (tj) tj.textContent = Math.max(0, Math.ceil(JUAL.t / 1000)) + " detik tersisa";
    return;
  }
  if (!A) return;
  const bekuAktif = Date.now() < (A.freezeT || 0);
  if (!bekuAktif) A.t -= 100;
  const ticks = Math.max(1, A.tMax / 100),
    skala = Math.min(2.5, 500 / ticks),
    left = A.t / A.tMax,
    p = price(1.1);
  // Setelah tawaran pemain: jeda balasan rival habis tanpa penantang → langsung menang
  if (!bekuAktif && A.lead == "Kamu" && !(A.balas > Date.now())) {
    A.balas = 0;
    A.instan = 1;
    return finish();
  }
  if (!bekuAktif) {
    const faseBalas = A.lead == "Kamu",
      c = A.rivals.filter((r) => r.n != A.lead && r.max >= p);
    if (
      c.length &&
      (faseBalas || left < 0.9) &&
      Math.random() <
        (faseBalas ? 0.22 : left < 0.24 ? 0.2 : 0.09) * skala
    ) {
      const r = any(c);
      rivalBid(r);
    }
    // bidding war: rival saling menawar lebih agresif sampai target
    if (A && A.war?.active && A.t > 0 && A.bid < A.war.target * 1.15) {
      const q = price(1.1),
        cw = A.rivals.filter((r) => r.n != A.lead && r.max >= q);
      if (cw.length && Math.random() < Math.min(0.45, 0.1 * skala)) {
        const r = any(cw);
        rivalBid(r);
      }
    }
  }
  if (A && A.on && A.lead != "Kamu" && A.t < A.tMax * 0.6) {
    const q = price(1.1);
    if (q <= Math.min(A.max, S.cash)) {
      A.bid = q;
      A.lead = "Kamu";
      A.t = A.tMax;
      sfx("bid");
      if (A.war?.active) {
        A.war.log.push({ who: "Kamu (otomatis)", bid: q });
        if (A.war.log.length > 6) A.war.log.shift();
      }
      if (pemainMemimpin()) return;
      render();
    }
  }
  if (!A) return;
  if (A.t <= 0) return finish();
  const b = document.getElementById("t");
  if (b) {
    const pct = Math.max(0, Math.min(100, (A.t / A.tMax) * 100));
    b.style.width = pct + "%";
    b.classList.toggle("urg", pct < 30 && !bekuAktif);
    b.classList.toggle("ice", bekuAktif);
  }
  const tx = document.getElementById("timerTeks");
  if (tx)
    tx.textContent = bekuAktif
      ? "❄️ Timer dibekukan " + Math.ceil((A.freezeT - Date.now()) / 1000) + " dtk"
      : Math.max(0, Math.ceil(A.t / 1000)) + " detik tersisa";
}, 100);
