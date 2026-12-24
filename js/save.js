/* SIMPAN & VALIDASI
 * Tulis localStorage key "jg", badge status simpan, dan validasi
 * ketat save/kode impor (termasuk flag palsu permanen).
 */

let _simpanStr = "",
  _simpanAt = 0,
  _simpanOk = true;
function tandaSimpan(ok = true, alasan = "") {
  const b = document.getElementById("sv");
  if (!b) return;
  if (!ok) {
    b.textContent = "⚠ Gagal menyimpan";
    b.className = "save-badge error";
    return;
  }
  const j = new Date(_simpanAt || Date.now()),
    waktu =
      String(j.getHours()).padStart(2, "0") +
      "." +
      String(j.getMinutes()).padStart(2, "0") +
      "." +
      String(j.getSeconds()).padStart(2, "0");
  b.textContent = "✓ Tersimpan " + waktu;
  b.className = "save-badge";
  b.title = alasan || "Tersimpan di perangkat ini";
}
function simpan(reason = "") {
  const str = JSON.stringify(S);
  if (
    reason === "render" &&
    str === _simpanStr &&
    Date.now() - _simpanAt < 2000
  ) {
    tandaSimpan(_simpanOk, reason);
    return _simpanOk;
  }
  try {
    localStorage.setItem("jg", str);
    _simpanStr = str;
    _simpanAt = Date.now();
    _simpanOk = true;
    tandaSimpan(true, reason);
    return true;
  } catch (e) {
    _simpanStr = "";
    _simpanOk = false;
    tandaSimpan(false);
    return false;
  }
}

function bersihkanSave(o) {
  const B = fresh(),
    err = (m) => {
      throw Error(m);
    };
  if (!o || typeof o !== "object" || Array.isArray(o)) err("bukan objek save");
  const fin = (v, lo, hi, nm = "angka") => {
    if (typeof v !== "number" || !Number.isFinite(v) || v < lo || v > hi)
      err(nm + " tidak valid");
    return v;
  };
  const int = (v, lo, hi, nm = "angka") => {
    if (typeof v !== "number" || !Number.isInteger(v) || v < lo || v > hi)
      err(nm + " tidak valid");
    return v;
  };
  const arr = (v, hi, nm = "daftar") => {
    if (!Array.isArray(v) || v.length > hi) err(nm + " tidak valid");
    return v;
  };
  const obj = (v, nm = "objek") => {
    if (!v || typeof v !== "object" || Array.isArray(v))
      err(nm + " tidak valid");
    return v;
  };
  const opt = (k, fn) => {
    if (o[k] !== undefined) r[k] = fn(o[k]);
  };
  const r = { ...B };
  // item game: validasi ketat bentuk lalu buang properti asing
  const item = (x, where, allowP) => {
    obj(x, "barang");
    const k = int(x.k, 0, V.length - 1, "venue barang"),
      v = fin(x.v, 0, 1e300, "nilai barang"),
      rr = int(x.r, 0, R.length - 1, "raritas barang"),
      m = int(x.m, 0, M.length - 1, "mutasi barang"),
      y = { k, v, r: rr, m };
    if (x.b !== undefined) {
      if (typeof x.b !== "string" || x.b.length > 100) err("nama barang");
      if (V[k].l.includes(x.b)) y.b = x.b;
      else if (x.n !== undefined) y.b = x.b;
      else err("nama barang tidak dikenal");
    }
    if (x.n !== undefined) {
      if (typeof x.n !== "string" || !x.n.length || x.n.length > 120)
        err("nama barang");
      y.n = x.n;
    }
    if (y.b === undefined && y.n === undefined) err("barang tanpa nama");
    ["f", "ok", "s", "lk", "palsu"].forEach((f) => {
      if (x[f] !== undefined) {
        if (![0, 1, true, false].includes(x[f])) err("status barang");
        if (x[f]) y[f] = 1;
      }
    });
    if (y.palsu) y.f = 1;
    if (y.ok && y.f) y.palsu = 1;
    if (x.g !== undefined) y.g = int(x.g, 1, GV.length - 1, "gavel");
    if (x.p !== undefined && allowP) y.p = fin(x.p, 1, 1e300, "harga etalase");
    if (allowP && y.p === undefined) y.p = Math.max(1, Math.round(y.v));
    return y;
  };
  r.cash = fin(o.cash, 0, 1e300, "uang");
  r.inv = arr(o.inv, 300, "gudang").map((x) => item(x, "inv", false));
  r.shelf = arr(o.shelf === undefined ? [] : o.shelf, 100, "etalase").map((x) =>
    item(x, "shelf", true),
  );
  r.truck = int(o.truck ?? 0, 0, 12, "upgrade rak");
  r.rak = int(o.rak ?? 0, 0, 10, "upgrade etalase");
  r.mata = int(o.mata ?? 0, 0, 6, "upgrade mata");
  r.hoki = int(o.hoki ?? 0, 0, 12, "upgrade hoki");
  r.kasir = int(o.kasir ?? 0, 0, 1, "kasir");
  r.staff = int(o.staff ?? 0, 0, 1, "karyawan");
  r.deco = int(o.deco ?? 0, 0, 12, "dekorasi");
  r.luck = int(o.luck ?? 0, 0, 20, "latihan");
  r.rep = int(o.rep ?? 0, 0, 1e12, "reputasi");
  r.pres = int(o.pres ?? 0, 0, 1000, "prestise");
  r.mute = int(o.mute ?? 0, 0, 1, "suara");
  r.veh = int(o.veh ?? 0, 0, VH.length - 1, "kendaraan");
  r.koin = fin(o.koin ?? 0, 0, 1e18, "koin");
  r.potT = fin(o.potT ?? 0, 0, 1e16, "ramuan");
  r.bosT = fin(o.bosT ?? 0, 0, 1e16, "timer bos");
  r.bos = int(o.bos ?? 0, 0, 1e9, "bos");
  r.bab = int(o.bab ?? 0, 0, 1000, "bab");
  r.rev = 2;
  if (r.shelf.length > 3 + r.rak * 2) err("etalase melebihi slot");
  if (r.inv.length > 8 + r.truck * 5 + VH[r.veh][3])
    err("gudang melebihi kapasitas");
  // index
  r.idx = {};
  if (o.idx !== undefined) {
    obj(o.idx, "index");
    const es = Object.entries(o.idx);
    if (es.length > 1000) err("index terlalu besar");
    for (const [key, val] of es) {
      if (
        typeof key !== "string" ||
        key.length > 140 ||
        !Array.isArray(val) ||
        val.length > M.length
      )
        err("index tidak valid");
      let sah = false;
      for (let k = 0; k < V.length; k++) {
        const pre = String(k);
        if (key.startsWith(pre) && V[k].l.includes(key.slice(pre.length))) {
          sah = true;
          break;
        }
      }
      if (!sah) err("nama index tidak dikenal");
      const mset = [
        ...new Set(val.map((x) => int(x, 0, M.length - 1, "mutasi index"))),
      ];
      r.idx[key] = mset;
    }
  }
  // perlengkapan
  r.eq = {};
  r.pakai = [];
  r.palu = [];
  if (o.eq !== undefined) {
    obj(o.eq, "perlengkapan");
    for (const [key, val] of Object.entries(o.eq)) {
      if (!/^\d+$/.test(key)) err("perlengkapan tidak valid");
      const j = int(+key, 0, EQ.length - 1, "perlengkapan");
      r.eq[j] = int(val, 1, 10, "level perlengkapan");
    }
  }
  if (o.pakai !== undefined) {
    const p = arr(o.pakai, 3, "perlengkapan terpasang").map((x) =>
      int(x, 0, EQ.length - 1, "perlengkapan terpasang"),
    );
    if (new Set(p).size !== p.length || p.some((j) => !r.eq[j]))
      err("perlengkapan terpasang tidak valid");
    r.pakai = p;
  }
  if (o.palu !== undefined) {
    const p = arr(o.palu, GV.length - 1, "gavel").map((x) =>
      int(x, 1, GV.length - 1, "gavel"),
    );
    if (new Set(p).size !== p.length) err("gavel ganda");
    r.palu = p;
  }
  // museum
  const balik = [];
  r.shelf = r.shelf.filter((x) => {
    if (x.lk || x.s || x.palsu) {
      balik.push(x);
      return false;
    }
    return true;
  });
  if (balik.length) r.inv.push(...balik);
  r.museum = arr(o.museum === undefined ? [] : o.museum, 6, "museum").map((x) =>
    item(x, "museum", false),
  );
  // pesanan kolektor
  if (o.order === undefined || o.order === null) r.order = null;
  else {
    obj(o.order, "pesanan");
    const k = int(o.order.k, 0, V.length - 1, "venue pesanan");
    if (typeof o.order.b !== "string" || !V[k].l.includes(o.order.b))
      err("barang pesanan tidak valid");
    r.order = { k, b: o.order.b, p: fin(o.order.p, 1, 1e300, "harga pesanan") };
  }
  // statistik, rekor
  r.stat = { ...B.stat };
  if (o.stat !== undefined) {
    obj(o.stat, "statistik");
    for (const k of Object.keys(r.stat))
      if (o.stat[k] !== undefined)
        r.stat[k] = int(o.stat[k], 0, 1e15, "statistik");
  }
  r.rec = { ...B.rec };
  if (o.rec !== undefined) {
    obj(o.rec, "rekor");
    if (o.rec.top !== undefined) r.rec.top = fin(o.rec.top, 0, 1e300, "rekor");
    if (o.rec.mut !== undefined) r.rec.mut = fin(o.rec.mut, 0, 1e9, "rekor");
    if (o.rec.untung !== undefined)
      r.rec.untung = fin(o.rec.untung, -1e300, 1e300, "rekor");
    if (o.rec.topN !== undefined) {
      if (typeof o.rec.topN !== "string" || o.rec.topN.length > 120)
        err("rekor");
      r.rec.topN = o.rec.topN;
    }
    if (o.rec.mutN !== undefined) {
      if (typeof o.rec.mutN !== "string" || o.rec.mutN.length > 120)
        err("rekor");
      r.rec.mutN = o.rec.mutN;
    }
  }
  // pencapaian
  r.ach = {};
  if (o.ach !== undefined) {
    obj(o.ach, "pencapaian");
    for (const [key, val] of Object.entries(o.ach)) {
      if (!/^\d+$/.test(key)) err("pencapaian");
      const j = int(+key, 0, AC.length - 1, "pencapaian");
      if (val === true || val === 1) r.ach[j] = 1;
    }
  }
  // hadiah index
  r.mile = {};
  if (o.mile !== undefined) {
    obj(o.mile, "hadiah index");
    for (const [key, val] of Object.entries(o.mile)) {
      const mt = /^(\d+)-(25|50|100)$/.exec(key);
      if (!mt || int(+mt[1], 0, V.length - 1, "venue hadiah") !== +mt[1])
        err("hadiah index tidak valid");
      if (val === true || val === 1) r.mile[+mt[1] + "-" + mt[2]] = 1;
    }
  }
  // misi harian
  if (o.day === undefined || o.day === null) r.day = null;
  else {
    obj(o.day, "misi");
    if (typeof o.day.d !== "string" || o.day.d.length > 80) err("misi");
    const base = { ...B.stat },
      got = {};
    if (o.day.base !== undefined) {
      obj(o.day.base, "misi");
      for (const k of Object.keys(base))
        if (o.day.base[k] !== undefined)
          base[k] = int(o.day.base[k], 0, 1e15, "misi");
    }
    if (o.day.got !== undefined) {
      obj(o.day.got, "misi");
      for (const [k, v] of Object.entries(o.day.got)) {
        if (!MS.some((m) => m[0] === k)) err("misi");
        if (v === true || v === 1) got[k] = 1;
      }
    }
    r.day = { d: o.day.d, base, got };
  }
  return r;
}
