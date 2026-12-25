/* AKSI
 * Semua aksi data: pamer/ambil museum, obral, hadiah index, gavel,
 * gacha, pasang, kunci, lebur, ramuan, jual perlengkapan, ekspor/impor.
 */

function aksi(a, j) {
  if (a == "pamer") {
    const i = S.inv[j];
    if (!i || i.lk || i.s || i.palsu || i.r <= 2 || S.museum.length >= museumCap()) {
      msg = i?.lk
        ? "Barang terkunci tidak bisa dipamerkan."
        : i?.s
          ? "Buka brankas dulu."
          : "Tidak bisa dipamerkan.";
      return;
    }
    S.museum.push(...S.inv.splice(j, 1));
  }
  if (a == "ambil") {
    if (S.inv.length >= cap()) {
      msg = "Gudang penuh.";
      return;
    }
    S.inv.push(...S.museum.splice(j, 1));
  }
  if (a == "obral") {
    const jual = S.inv.filter((i) => boleh(i, +j)),
      total = Math.round(jumlah(jual) * 0.6);
    S.inv = S.inv.filter((i) => !boleh(i, +j));
    S.cash += total;
    if (total > 0) catatKas("obral", "Obral " + jual.length + " barang", total);
    sfx("sell");
    msg = jual.length + " barang terjual, dapat " + $(total) + ".";
  }
  if (a == "mile") {
    const t = TG.find((t) => t[0] == j),
      key = iv + "-" + j;
    if (!S.mile[key] && found(iv) * 100 >= V[iv].l.length * t[0]) {
      const hd = Math.round(V[iv].base * t[1]);
      S.mile[key] = 1;
      S.cash += hd;
      catatKas("index", "Hadiah Index " + V[iv].n + " " + j + "%", hd);
      sfx("perk");
    }
  }
  if (a == "gavel") {
    const n = +j;
    if (n === 0 || S.palu.includes(n)) pilih = n;
  }
  if (a == "gacha") {
    const n = +j === 10 ? 10 : 1,
      hrg = hargaGacha(n);
    if (S.koin >= hrg) {
      S.koin -= hrg;
      putar(n);
    } else {
      msg = "Koin kurang untuk gacha (" + hrg + " koin). Menangkan lelang untuk koin.";
    }
  }
  if (a == "upmus") {
    if ((S.musLv || 0) >= 10) {
      msg = "Museum sudah level maksimal (10).";
    } else {
      const c = biayaMuseum();
      if (S.cash < c) {
        msg = "Uang kurang untuk upgrade museum (" + $(c) + ").";
      } else {
        S.cash -= c;
        S.musLv = (S.musLv || 0) + 1;
        catatKas("museum", "Upgrade Museum Lv " + S.musLv, -c);
        msg =
          "🏛️ Museum Lv " +
          S.musLv +
          ": kapasitas " +
          museumCap() +
          " barang, tiket ×" +
          museumTiket().toFixed(2) +
          ", bonus set +" +
          Math.round(museumSetBonus() * 100) +
          "%.";
        sfx("perk");
      }
    }
  }
  if (a == "tema") {
    S.theme = (S.theme + 1) % 3;
    applyTheme();
    msg = "🎨 Tema: " + THEME_N[S.theme] + (S.theme === 0 ? " (ikuti sistem)" : "") + ".";
  }
  if (a == "vib") {
    S.vib = S.vib ? 0 : 1;
    msg = S.vib ? "📳 Getaran dinyalakan." : "📴 Getaran dimatikan.";
    if (S.vib) getar(40);
  }
  if (a == "backup") {
    if (catatBackup(JSON.stringify(S))) {
      msg = "Backup dibuat. Total slot terisi: " + daftarBackup().length + "/5.";
    } else {
      msg = "Gagal membuat backup.";
    }
  }
  if (a == "pulihkan") {
    const slot = +j,
      b = bacaBackup(slot);
    if (!b) {
      msg = "Backup slot " + slot + " tidak ditemukan.";
      toast(msg, "error");
      return;
    }
    try {
      const o = JSON.parse(b.s),
        baru = bersihkanSave(o),
        sebelum = JSON.stringify(S);
      S = baru;
      order();
      trip = null;
      A = null;
      offer = null;
      loot = [];
      pilih = 0;
      gv = 0;
      iv = 0;
      batas = 15;
      catatBackup(sebelum);
      resetTampilUang();
      applyTheme();
      simpan("pulihkan");
      msg = "Backup slot " + slot + " berhasil dipulihkan.";
      bunyi(880, 0.2);
    } catch (e) {
      msg = "Backup rusak: " + esc(e.message || "tidak valid") + ".";
      toast(msg, "error");
    }
  }
  if (a == "syncSimpan") {
    const el = document.getElementById("syncUrl"),
      url = (el?.value || "").trim();
    if (url && !/^https?:\/\//i.test(url)) {
      msg = "URL sinkron harus diawali http:// atau https://.";
      toast(msg, "error");
      return;
    }
    tulisSyncCfg({ url });
    msg = url
      ? "Endpoint sinkron disimpan. Mencoba sinkron…"
      : "Sinkron dimatikan (tetap lokal).";
    perbaruiStatusSync();
    sinkronAman(true);
  }
  if (a == "syncUlang") {
    msg = "Mencoba sinkron ulang…";
    sinkronAman(true);
  }
  if (a == "pasang") {
    const n = +j,
      p = S.pakai.indexOf(n);
    if (p >= 0) S.pakai.splice(p, 1);
    else if (S.pakai.length < 3) S.pakai.push(n);
  }
  if (a == "fr") fr = +j;
  if (a == "fm") fm = fm ? 0 : 1;
  if (a == "kunci") S.inv[j].lk = S.inv[j].lk ? 0 : 1;
  if (a == "lebur") {
    const i = S.inv[j],
      n = i && naik(i.m),
      tiga = i ? kembar(i).slice(0, 3) : [];
    if (i && !i.lk && !i.s && !i.f && !i.palsu && n && tiga.length == 3) {
      const v = Math.round(
        Math.min(
          jumlah(tiga) * 1.2,
          (jumlah(tiga) / 3 / M[i.m || 0][1]) * M[n][1],
        ),
      );
      S.inv = S.inv.filter((x) => !tiga.includes(x));
      S.inv.unshift({ k: i.k, b: i.b, r: i.r, m: n, v });
      (S.idx[i.k + i.b] = S.idx[i.k + i.b] || []).push(n);
      S.idx[i.k + i.b] = [...new Set(S.idx[i.k + i.b])];
      msg = "Lebur berhasil: " + name(S.inv[0]) + ", nilai " + $(v) + ".";
      bunyi(600, 0.3);
    }
  }
  if (a == "lagi") batas += 15;
  if (a == "wil") wil = +j;
  if (a == "tab") batas = 15;
  if (a == "auto" && A) A.on = !A.on;
  if (a == "batas" && A) A.max = Math.round(A.max * +j);
  if (a == "bab" && CR[S.bab]?.[1]()) {
    S.cash += CR[S.bab][2];
    S.bab++;
  }
  if (a == "ramuan" && S.koin >= 15 && Date.now() >= S.potT) {
    S.koin -= 15;
    S.potT = Date.now() + 3e5;
    bunyi(800, 0.3);
  }
  if (a != "jualeq") yk = -1;
  if (a == "jualeq" && S.eq[j]) {
    const t = EQ[j][3];
    if (t > 0 && yk != j) yk = +j;
    else {
      yk = -1;
      S.koin += HJ[t];
      if (!--S.eq[j]) {
        delete S.eq[j];
        S.pakai = S.pakai.filter((x) => x != j);
      }
      msg = EQ[j][0] + " dijual, +" + HJ[t] + " koin.";
    }
  }
  if (a == "rekor") {
    simpanRekorLokal("manual");
    msg = "Skor " + skorPemain() + " disimpan ke papan rekor lokal.";
  }
  if (a == "mute") {
    S.mute = S.mute ? 0 : 1;
    msg = S.mute ? "🔇 Suara dimatikan." : "🔊 Suara dinyalakan.";
  }
  if (a == "skill") {
    const sk = SKILL_TREE.find((x) => x.id === j);
    if (sk && skillPoin() > 0 && skillLv(sk.id) < sk.max) {
      S.skill = S.skill || {};
      S.skill[sk.id] = skillLv(sk.id) + 1;
      sfx("perk");
      msg = `✨ ${sk.n} naik ke Lv ${S.skill[sk.id]}/${sk.max} (${sk.d}).`;
    }
  }
  if (a == "kasToggle") bukaKas = bukaKas ? 0 : 1;
  if (a == "tutTutup") {
    S.tut = 1;
    msg = "Selamat berburu harta di gudang!";
  }
  if (a == "idxF") idxFilter = ["semua", "ada", "belum"].includes(j) ? j : "semua";
  if (a == "skipTrip" && trip) {
    const x = trip;
    trip = null;
    mulai(x.k, x.p, x.mode);
  }
  if (a == "intip" && A && !A.intip) {
    const terlihat = 2 + S.mata + skillLv("insting");
    const biayaIntip = Math.max(5, Math.round((A.awal || A.bid) * 0.12));
    if (terlihat >= A.items.length) {
      msg = "Semua barang sudah terlihat dari pintu.";
    } else if (S.cash < biayaIntip) {
      msg = "Uang kurang untuk mengintip (" + $(biayaIntip) + ").";
      sfx("error");
    } else {
      S.cash -= biayaIntip;
      A.intip = 1;
      catatKas("taktik", "Intip barang lelang", -biayaIntip);
      sfx("bid");
      msg = "👁️ Berhasil mengintip +1 barang tambahan di dalam gudang!";
    }
  }
  if (a == "beku" && A && !A.beku) {
    A.beku = 1;
    A.freezeT = Date.now() + 4000;
    sfx("freeze");
    msg = "❄️ Timer dan rival dibekukan 4 detik!";
  }
  if (a == "titip") {
    if (mulaiJual(+j)) scrollTo(0, 0);
  }
  if (a == "ketokJual" && JUAL) {
    selesaiJual(true);
  }
  if (a == "batalJual" && JUAL) {
    selesaiJual(false);
  }
  if (a == "salinSkor") {
    const teks = kartuSkorTeks();
    try {
      navigator.clipboard?.writeText(teks).then(
        () => toast("Kartu skor disalin! Siap dibagikan.", "ok"),
        () => dialog("Kartu Skor Kamu", esc(teks), [["Tutup", "tutup"]]),
      );
      if (!navigator.clipboard) dialog("Kartu Skor Kamu", esc(teks), [["Tutup", "tutup"]]);
      msg = "Kartu skor siap dibagikan.";
    } catch (e) {
      dialog("Kartu Skor Kamu", esc(teks), [["Tutup", "tutup"]]);
    }
  }
  if (a == "ekspor") {
    try {
      simpan("ekspor");
      kode = btoa(encodeURIComponent(JSON.stringify(S)));
      msg = "Kode save dibuat. Salin dari kotak di bawah.";
      try {
        navigator.clipboard?.writeText(kode).then(
          () => toast("Kode save disalin ke clipboard.", "ok"),
          () => {},
        );
      } catch (e) {}
    } catch (e) {
      msg = "Gagal membuat kode save.";
    }
  }
  if (a == "impor") {
    const el = document.getElementById("kode"),
      raw = (el?.value || "").trim();
    kode = raw;
    try {
      if (!raw || raw.length > 400000)
        throw Error("Kode kosong atau terlalu panjang");
      if (!/^[A-Za-z0-9+/=\s]+$/.test(raw))
        throw Error("Kode bukan Base64 yang valid");
      const t = decodeURIComponent(atob(raw.replace(/\s+/g, "")));
      if (t.length > 300000 || /[<>]/.test(t))
        throw Error("Isi kode berbahaya atau terlalu besar");
      const o = JSON.parse(t),
        baru = bersihkanSave(o),
        sebelum = JSON.stringify(S);
      S = baru;
      catatBackup(sebelum);
      resetTampilUang();
      applyTheme();
      order();
      trip = null;
      A = null;
      offer = null;
      loot = [];
      pilih = 0;
      gv = 0;
      iv = 0;
      batas = 15;
      kode = "";
      simpan("impor");
      msg = "Progres berhasil dimuat dan divalidasi.";
      bunyi(880, 0.2);
    } catch (e) {
      msg =
        "Kode tidak valid: " +
        esc(e.message || "format salah") +
        ". Salin seluruh kodenya lalu coba lagi.";
      toast(msg, "error");
    }
  }
}
