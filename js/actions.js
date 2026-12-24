/* AKSI
 * Semua aksi data: pamer/ambil museum, obral, hadiah index, gavel,
 * gacha, pasang, kunci, lebur, ramuan, jual perlengkapan, ekspor/impor.
 */

function aksi(a, j) {
  if (a == "pamer") {
    const i = S.inv[j];
    if (!i || i.lk || i.s || i.palsu || i.r <= 2 || S.museum.length >= 6) {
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
    msg = jual.length + " barang terjual, dapat " + $(total) + ".";
  }
  if (a == "mile") {
    const t = TG.find((t) => t[0] == j),
      key = iv + "-" + j;
    if (!S.mile[key] && found(iv) * 100 >= V[iv].l.length * t[0]) {
      S.mile[key] = 1;
      S.cash += V[iv].base * t[1];
    }
  }
  if (a == "gavel") {
    const n = +j;
    if (n === 0 || S.palu.includes(n)) pilih = n;
  }
  if (a == "gacha" && S.koin >= (j == 10 ? 90 : 10)) {
    S.koin -= j == 10 ? 90 : 10;
    putar(+j);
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
  if (a == "mute") S.mute = S.mute ? 0 : 1;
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
        baru = bersihkanSave(o);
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
