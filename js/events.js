/* EVENT HANDLER
 * Delegasi klik data-a pada #app, tombol dialog modal, tombol Escape.
 */

app.onclick = (e) => {
  const d = e.target.closest("button")?.dataset.a;
  if (!d) return;
  const [a, j, p] = d.split(":"),
    oldMsg = msg;
  let winTeks = "";
  if (a != "reset") sure = 0;
  if (a == "tab") {
    view = j;
    loot = [];
  }
  if (a == "iv") iv = +j;
  if (a == "mode") {
    if ((j == "normal" || j == "cepat" || j == "pekan")) {
      if (j == "pekan" && !akhirPekan()) {
        msg = "🎉 Lelang Akhir Pekan hanya buka Sabtu–Minggu.";
        infoToast(msg, "error");
        render();
        return;
      }
      modeLelang = j;
      msg = "🎮 Mode lelang: " + MODE_LELANG[j].n + ". " + MODE_LELANG[j].info;
    }
  }
  if (a == "kilat" || a == "pekan") {
    const k = +j,
      mode = a == "pekan" ? "pekan" : "cepat";
    if (a == "pekan" && !akhirPekan()) {
      msg = "🎉 Lelang Akhir Pekan hanya buka Sabtu–Minggu.";
      infoToast(msg, "error");
      render();
      return;
    }
    const c = bisaLelang(k, 0);
    if (!c.cukup) {
      peringatanDana(k, 0, c);
      return;
    }
    loot = [];
    trip = {
      k,
      p: 0,
      mode,
      t: 0,
      d: Math.max(8, Math.round((12 + k * 5) / (1 + S.veh * 0.6))),
    };
    scrollTo(0, 0);
  }
  if (a == "go" || a == "polisi" || a == "bos") {
    const pol = a == "bos" ? 2 : a == "polisi" ? 1 : 0,
      k = +j;
    if (a == "go" && modeLelang === "pekan" && !akhirPekan()) {
      modeLelang = "normal";
      msg = "🎉 Lelang Akhir Pekan sudah berakhir, dialihkan ke Lelang Biasa.";
      infoToast(msg, "error");
      render();
      return;
    }
    const c = bisaLelang(k, pol);
    if (!c.cukup) {
      peringatanDana(k, pol, c);
      return;
    }
    loot = [];
    trip = { k, p: pol, t: 0, d: Math.max(8, Math.round((12 + k * 5) / (1 + S.veh * 0.6))) };
    if (a == "go") trip.mode = modeLelang;
    scrollTo(0, 0);
  }
  if (a == "beli" && +j == S.veh + 1 && S.cash >= VH[j][2]) {
    S.cash -= VH[j][2];
    S.veh = +j;
    msg =
      "Kendaraan baru: " +
      VH[j][0] +
      " " +
      VH[j][1] +
      ". Kapasitas gudang " +
      cap() +
      ".";
  }
  if (a == "buka") {
    const i = S.inv[j];
    if (!i || !i.s || i.lk) {
      msg = i?.lk
        ? "Barang terkunci. Buka kuncinya dulu."
        : "Brankas ini sudah dibuka.";
      infoToast(msg);
      render();
      return;
    }
    const bb = Math.round(i.v * 0.3);
    if (S.cash < bb) {
      msg = "Uang kurang untuk membuka brankas (" + $(bb) + ").";
      infoToast(msg, "error");
      render();
      return;
    }
    S.cash -= bb;
    S.stat.brankas++;
    const win = Math.random() < 0.5;
    i.v = Math.max(2, Math.round(i.v * (win ? rnd(2, 5) : rnd(0.1, 0.5))));
    i.s = 0;
    i.n = win ? "Harta Brankas" : "Kertas Tak Berharga";
    msg = `Brankas dibuka: ${i.n}, nilai ${$(i.v)}.`;
  }
  if (a == "cek") {
    const i = S.inv[j];
    if (!i || i.palsu || i.ok || i.lk || i.s) {
      msg = i?.lk
        ? "Barang terkunci tidak bisa diperiksa."
        : i?.palsu
          ? "Barang ini sudah dinyatakan PALSU."
          : "";
      if (msg) {
        infoToast(msg, "error");
        render();
      }
      return;
    }
    const biayaCek = Math.round(i.v * 0.05);
    if (S.cash < biayaCek) {
      msg = "Uang kurang untuk memeriksa (" + $(biayaCek) + ").";
      infoToast(msg, "error");
      render();
      return;
    }
    S.cash -= biayaCek;
    i.ok = 1;
    if (i.f || i.palsu) {
      const asli = name(i);
      i.f = 1;
      i.palsu = 1;
      i.v = Math.max(2, Math.round(i.v * 0.1));
      i.r = 0;
      i.m = 0;
      msg = `⚠ ${asli} ternyata <b>PALSU</b>! Mutasi direset ke Normal, nilai turun ke ${$(i.v)}. Barang palsu tidak bisa dipajang atau dikirim ke pesanan kolektor.`;
      bunyi(120, 0.3);
    } else msg = name(i) + " asli.";
  }
  if (a == "klaim") {
    daily();
    const m = MS.find((m) => m[0] == j);
    if (m && !S.day.got[j] && S.stat[j] - S.day.base[j] >= m[2]) {
      S.day.got[j] = 1;
      const hd = Math.round(300 + worth() * 0.03);
      S.cash += hd;
      msg = "Misi selesai: " + m[1] + ", dapat " + $(hd) + ".";
    }
  }
  if (a == "prestige" && worth() >= target()) {
    // klaim pencapaian lebih dulu agar hadiahnya tidak terpicu ulang setelah reset
    cek();
    const p2 = S.pres + 1,
      mu2 = (p2 >= 3 ? 1.1 : 1) * (p2 >= 5 ? 1.15 : 1),
      lk2 = (p2 >= 2 ? 0.1 : 0) + (p2 >= 5 ? 0.15 : 0),
      tp = tierPrestise(),
      nxt = tp.next;
    dialog(
      "Mulai ulang dengan Prestise?",
      `Kamu akan mulai dari awal dengan <b>uang $300</b>, tetapi <b>Index, pencapaian, gavel, kendaraan, perlengkapan, koin, rekor, bab cerita, level museum, dan preferensi tetap</b>. Tier sekarang: <b>${tp.n}</b>${nxt ? ` → berikutnya <b>${nxt.n}</b> (${nxt.d})` : " (tier tertinggi)"}. Setelah prestise: bonus jual total +${Math.round(((1 + 0.25 * p2) * mu2 - 1) * 100)}%, ${lk2 ? "bonus luck tier +" + Math.round(lk2 * 100) + "%, " : ""}museum tetap.`,
      [
        ["Ya, Prestise", "prestigeYa"],
        ["Batal", "batalPrestise", "s"],
      ],
    );
    return;
  }
  if (a == "prestigeYa" && worth() >= target()) {
    const {
      pres,
      idx,
      ach,
      mile,
      palu,
      koin,
      eq,
      pakai,
      rec,
      bos,
      bab,
      musLv,
      pity,
      mute,
      vib,
      theme,
      veh,
      deco,
      staff,
      rep,
      stat,
      skill,
      tut,
    } = S;
    catatBackup(JSON.stringify(S));
    simpanRekorLokal("prestise");
    S = {
      ...fresh(),
      pres: pres + 1,
      idx,
      ach,
      mile,
      palu,
      koin,
      eq,
      pakai,
      rec,
      bos,
      bab,
      musLv: musLv || 0,
      pity: pity || 0,
      mute: mute || 0,
      vib: vib === undefined ? 1 : vib,
      theme: theme || 0,
      veh: veh || 0,
      deco: deco || 0,
      staff: staff || 0,
      rep: rep || 0,
      stat: { ...fresh().stat, ...(stat || {}) },
      skill: { ...(skill || {}) },
      tut: tut ? 1 : 0,
    };
    A = null;
    JUAL = null;
    trip = null;
    offer = null;
    loot = [];
    resetTampilUang();
    applyTheme();
    order();
    const tp = tierPrestise();
    msg =
      "✨ Prestise " +
      S.pres +
      "! Tier " +
      tp.n +
      ": " +
      tp.d +
      " +1 poin skill baru. Bonus jual total +" +
      Math.round(((1 + 0.25 * S.pres) * jualTierMu() - 1) * 100) +
      "%, mulai dari awal.";
    sfx("perk");
    simpanRekorLokal("prestise-baru");
  }
  if (a == "bid" && A && price(+j) <= S.cash) {
    A.bid = price(+j);
    A.lead = "Kamu";
    A.t = A.tMax || 50000;
    sfx("bid");
    if (A.war?.active) {
      A.war.log.push({ who: "Kamu", bid: A.bid });
      if (A.war.log.length > 6) A.war.log.shift();
    }
    if (+j > 1.2) A.rivals.forEach((r) => (r.max *= rnd(0.85, 1)));
    if (pemainMemimpin()) winTeks = msg;
  }
  if (a == "skip") {
    A = null;
    msg = "Kamu mundur dari lelang.";
  }
  if (a == "kerja") {
    S.cash += 25;
    msg = "Kerja angkut barang: +$25.";
  }
  if (a == "pajang") {
    const i = S.inv[j];
    let tolak = "";
    if (!i || i.lk)
      tolak = "Barang terkunci tidak bisa dipajang. Buka kuncinya dulu.";
    else if (i.s)
      tolak = "Brankas terkunci belum bisa dipajang. Buka brankasnya dulu.";
    else if (i.palsu) tolak = "Barang PALSU tidak bisa dipajang di etalase.";
    else if (S.shelf.length >= slots())
      tolak = "Etalase penuh. Tambah atau tarik barang dulu.";
    if (tolak) {
      msg = tolak;
      infoToast(msg, "error");
      render();
      return;
    }
    const it = S.inv.splice(j, 1)[0];
    S.shelf.push({ ...it, p: it.v });
    msg = name(it) + " dipajang seharga " + $(it.v) + ".";
  }
  if (a == "isi") {
    isi();
    msg = "Barang yang bisa dipajang sudah dipindah ke etalase.";
  }
  if (a == "tarik") {
    const it = S.shelf[j];
    if (!it) return;
    if (offer?.i == it) offer = null;
    S.inv.push(...S.shelf.splice(j, 1));
    msg = name(it) + " ditarik ke gudang.";
  }
  if (a == "min" || a == "plus") {
    const i = S.shelf[j];
    if (!i) return;
    i.p = Math.max(1, Math.round(i.p * (a == "min" ? 0.9 : 1.1)));
  }
  if (a == "cepat") {
    const i = S.inv[j];
    if (!i || i.lk || i.s) return;
    const it = S.inv.splice(j, 1)[0];
    if (it.palsu) {
      msg = name(it) + " (palsu) dibuang dari gudang.";
      sfx("click");
    } else {
      const got = Math.round(it.v * (it.f ? 0.1 : 0.6));
      S.cash += got;
      catatKas("jual", "Jual cepat: " + name(it), got);
      sfx("sell");
      msg =
        name(it) +
        (it.f ? " (ternyata palsu) " : " ") +
        "dijual cepat, dapat " +
        $(got) +
        ".";
    }
  }
  if (a == "cuci") {
    const i = S.inv[j];
    if (!i || i.lk || i.s || i.palsu) return;
    const c = Math.round(i.v * 0.15);
    if (S.cash < c || !(i.m == 1 || i.m == 2)) return;
    S.cash -= c;
    i.v = Math.round(i.v / M[i.m][1]);
    i.m = 0;
    const f = S.idx[i.k + i.b];
    if (f && !f.includes(0)) f.push(0);
    msg = name(i) + " dibersihkan, mutasi jadi Normal.";
  }
  if (a == "kirim" && j >= 0) {
    const i = S.inv[j];
    if (!i) {
      msg = "Barang tidak ditemukan.";
      infoToast(msg, "error");
      render();
      return;
    }
    if (i.f || i.palsu) {
      msg = "Barang PALSU tidak bisa dikirim ke pesanan kolektor.";
      simpan();
      render();
      infoToast(msg, "error");
      return;
    }
    if (!S.order || i.k != S.order.k || i.b != S.order.b) {
      msg = "Barang ini bukan pesanan kolektor yang sedang aktif.";
      infoToast(msg, "error");
      render();
      return;
    }
    if (i.lk || i.s) {
      msg = "Barang terkunci atau masih di brankas tidak bisa dikirim.";
      infoToast(msg, "error");
      render();
      return;
    }
    const it = S.inv.splice(j, 1)[0],
      got = Math.round(S.order.p * M[i.m][1]);
    S.cash += got;
    S.stat.kirim++;
    catatKas("order", "Pesanan: " + name(it), got);
    sfx("sell");
    msg = "Pesanan terkirim, dapat " + $(got) + ".";
    order();
  }
  if (a == "ganti") {
    const biaya = Math.round(S.order.p * 0.05);
    if (S.cash >= biaya) {
      S.cash -= biaya;
      order();
      msg = "Pesanan kolektor diganti.";
    } else {
      msg = "Uang kurang untuk mengganti pesanan.";
    }
  }
  if (a == "ya" && offer) {
    sell(offer.i, offer.p);
    offer = null;
  }
  if (a == "tidak") {
    offer = null;
    msg = "Tawaran ditolak.";
  }
  if (a == "up") {
    const up = UP.find((u) => u[0] == j);
    if (!up || typeof S[j] !== "number") {
      msg = "Upgrade tidak dikenal.";
      infoToast(msg, "error");
      render();
      return;
    }
    const biayaUp = biayaUpgrade(j);
    if (S[j] >= up[4]) {
      msg = up[1] + " sudah level maksimal.";
    } else if (S.cash < biayaUp) {
      msg = "Uang kurang untuk upgrade " + up[1] + " (" + $(biayaUp) + ").";
    } else {
      S.cash -= biayaUp;
      S[j]++;
      catatKas("upgrade", up[1] + " Lv " + S[j], -biayaUp);
      msg =
        up[1] +
        " ditingkatkan ke level " +
        S[j] +
        "/" +
        up[4] +
        ". " +
        up[2] +
        (j == "rak" ? " (Etalase " + slots() + " slot)" : j == "truck" ? " (Gudang " + cap() + " slot)" : "") +
        ".";
      sfx("perk");
    }
  }
  if (a == "reset") {
    if (!sure) sure = 1;
    else {
      sure = 0;
      catatBackup(JSON.stringify(S));
      simpanRekorLokal("reset");
      S = fresh();
      order();
      A = null;
      JUAL = null;
      trip = null;
      offer = null;
      loot = [];
      resetTampilUang();
      applyTheme();
      view = "lelang";
      msg = "Mulai baru.";
    }
  }
  aksi(a, j);
  daily();
  cek();
  if (winTeks) msg = msg === winTeks ? winTeks : winTeks + " " + msg;
  if (
    msg !== oldMsg &&
    msg &&
    a != "impor" &&
    !["go", "polisi", "bos"].includes(a)
  )
    infoToast(msg);
  render();
};
app.addEventListener("input", (e) => {
  if (e.target && e.target.id === "cariInv") {
    cariInv = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const el = document.getElementById("cariInv");
    if (el) {
      el.focus();
      try {
        el.setSelectionRange(pos, pos);
      } catch (_) {}
    }
  }
});
app.addEventListener("change", (e) => {
  if (e.target && e.target.id === "urutInv") {
    urutInv = e.target.value;
    render();
  }
});
let modalRoot = document.getElementById("modalRoot");
modalRoot?.addEventListener("click", (ev) => {
  const t = ev.target.closest("[data-m]");
  if (!t) return;
  const m = t.dataset.m;
  if (m == "back") {
    if (ev.target === t) tutupDialog();
    return;
  }
  if (m == "tutup") {
    tutupDialog();
    return;
  }
  if (m == "ganti") {
    tutupDialog();
    msg =
      "Pilih gavel lain yang terjangkau uangmu (atau Gavel Kayu), lalu ketuk venue lagi.";
    render();
    setTimeout(() => {
      const gb = document.getElementById("gavelBox");
      gb?.scrollIntoView({ behavior: "smooth", block: "center" });
      gb?.focus({ preventScroll: true });
    }, 40);
    infoToast(msg);
    return;
  }
  if (m == "batal") {
    tutupDialog();
    pilih = 0;
    msg = "Dibatalkan. Uang tidak dipotong; pilih gavel lain atau venue lagi.";
    render();
    infoToast(msg);
    return;
  }
  if (m == "batalPrestise") {
    tutupDialog();
    msg = "Prestise dibatalkan. Progresmu tetap aman.";
    render();
    infoToast(msg);
    return;
  }
  if (m == "prestigeYa") {
    tutupDialog();
    const f = { dataset: { a: "prestigeYa" }, closest: () => f };
    app.onclick({ target: f });
    return;
  }
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape" && dialogAktif) tutupDialog();
});
