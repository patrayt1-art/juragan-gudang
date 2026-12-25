/* RENDER
 * Merender seluruh tab dan komponen ke #app, lalu simpan("render").
 */

let _lastView = null;

function render() {
  if (!S.order) order();
  const prevScroll =
    !A && !JUAL && !trip && _lastView === view ? window.scrollY : -1;
  _lastView = view;
  const w = worth(),
    next = V.find((v) => v.need > w);
  let h = `<div class="row top"><div><h1>🔨 Juragan Gudang</h1><small class="sub-tag">v4 · ${V.length} venue · ${GV.length} gavel</small></div><div class="saldo"><b id="cash" aria-label="Uang tunai">${$(S.cash)}</b><small>Net Worth <span id="worth">${$(w)}</span></small><small>🪙 ${S.koin} koin</small><span class="save-badge" id="sv" role="status" aria-live="polite">Menyiapkan…</span></div></div>${next ? meter((w / next.need) * 100) + `<small>${next.e} ${next.n} terbuka di ${$(next.need)}</small>` : ""}`;
  if (trip) {
    h += `<div class="c trip-card"><div class="row"><b>Menuju ${trip.p == 2 ? "lelang bos" : trip.p ? "lelang polisi" : V[trip.k].n}${trip.mode ? " · " + MODE_LELANG[trip.mode].n : ""}</b>${btn("skipTrip", "⚡ Lewati", 0, "s")}</div><div id="road" style="font-size:34px;transform:scaleX(-1);text-align:right;padding:6px 0">${VH[S.veh][0]}</div>${meter(0, "jalan")}<small>Kendaraanmu: ${VH[S.veh][1]}. Ketuk Lewati untuk langsung masuk lelang.</small></div>`;
  } else if (JUAL) {
    const it = JUAL.item;
    h += `<h2>📣 Titip Lelang Barang</h2><div class="door jual-door">${JUAL.lead ? esc(JUAL.lead) + " menawar tertinggi" : "Menunggu tawaran pertama…"}<b>${$(JUAL.bid)}</b></div>${meter((JUAL.t / JUAL.tMax) * 100, "tj")}<small id="timerJual">${Math.max(0, Math.ceil(JUAL.t / 1000))} detik tersisa</small><div class="c" style="border-left:6px solid ${R[it.r][1]}">${tag(it)}<small>Biarkan rival saling menawar untuk harga tertinggi, atau ketok palu sekarang.</small><div class="row" style="margin-top:8px">${btn("ketokJual", JUAL.lead ? "🔨 Terima " + $(JUAL.bid) : "Tunggu penawar", !JUAL.lead)}${btn("batalJual", "Batalkan", 0, "s")}</div></div><div class="c"><b>Riwayat tawaran</b><div class="war-log">${JUAL.log.length ? JUAL.log.map((l) => `<div class="war-line">🔨 ${esc(l.who)} — <b>${$(l.bid)}</b></div>`).join("") : "<small>Rival sedang menaksir barangmu…</small>"}</div></div><div class="c">${JUAL.rivals.map((r) => `<div class="rival-row"><small>${esc(r.n)}: ${esc(r.s)}</small></div>`).join("")}</div>`;
  } else if (A) {
    const md = MODE_LELANG[A.mode] || MODE_LELANG.normal,
      bekuAktif = Date.now() < (A.freezeT || 0),
      biayaIntip = Math.max(5, Math.round((A.awal || A.bid) * 0.12)),
      terlihat = 2 + S.mata + skillLv("insting") + (A.intip || 0),
      bisaIntip = !A.intip && terlihat < A.items.length;
    h += `<h2>${A.v.e} ${A.v.n} <span class="pill mode-pill">${md.n}</span></h2><div class="c" style="border-left:8px solid ${GV[A.g][1]}"><b>🔨 ${GV[A.g][0]}</b><small>${isiGavel(A.g)}</small><small>🪙 ${A.koin} koin di gudang ini${md.info ? " • " + md.info : ""}${A.bonus ? " Bonus tunai jika menang: " + $(A.bonus) + "." : ""}</small></div><div class="door ${A.lead == "Kamu" ? "lead-you" : ""} ${bekuAktif ? "is-ice" : ""}"><div class="shutter-svg" aria-hidden="true"><span></span><span></span><span></span></div>${A.lead ? esc(A.lead) + " memimpin" : "Tawaran awal"}<b>${$(A.bid)}</b></div>${meter((A.t / A.tMax) * 100, "t")}<small id="timerTeks">${bekuAktif ? "❄️ Timer dibekukan " + Math.ceil((A.freezeT - Date.now()) / 1000) + " dtk" : Math.max(0, Math.ceil(A.t / 1000)) + " detik tersisa"}</small>
  <div class="row">${btn("bid:1.1", "Tawar " + $(price(1.1)), A.lead == "Kamu" || price(1.1) > S.cash)}${btn("bid:1.35", "Gertak " + $(price(1.35)), A.lead == "Kamu" || price(1.35) > S.cash)}${btn("skip", "Mundur", 0, "s")}</div>
  <div class="c taktik-box"><div class="row"><b>⚡ Taktik lelang (1× per lelang)</b><div class="row">${btn("intip", A.intip ? "👁️ Sudah diintip" : "👁️ Intip +1 (" + $(biayaIntip) + ")", !bisaIntip || S.cash < biayaIntip, "s")}${btn("beku", A.beku ? "❄️ Terpakai" : "❄️ Bekukan 4 dtk", !!A.beku, "s")}</div></div><small>Tanpa rival yang menawar lagi setelah tawaranmu, lelang langsung selesai dan kamu menang.</small></div>
  <div class="c"><b>Tawar otomatis sampai ${$(A.max)}</b><small>Aktif saat sisa waktu ≤60% dan rival memimpin.</small><div class="row">${btn("batas:0.75", "−", 0, "s")}${btn("batas:1.5", "+", 0, "s")}${btn("auto", A.on ? "Matikan" : "Nyalakan")}</div></div>
  ${A.war?.active ? `<div class="c war-box"><b>⚔️ Bidding War!</b><small>Rival saling menawar lebih agresif sampai sekitar ${$(A.war.target)}. Tawaran terbaru:</small><div class="war-log">${A.war.log.slice(-4).map((l, n) => `<div class="war-line" style="animation-delay:${n * 0.05}s">${l.war ? "" : "🔨 "}${esc(l.who)}${l.bid ? " — <b>" + $(l.bid) + "</b>" : ""}</div>`).join("")}</div></div>` : ""}
  <div class="c">${A.rivals.map((r) => {
    const anyar = r.last && r.lastT && Date.now() - r.lastT < 1400;
    return `<div class="rival-row ${anyar ? "bid-now" : ""}"><small>${esc(r.n)}: ${esc(r.s)}</small>${anyar ? `<span class="rival-bid">+${$(r.last)}</span>` : ""}</div>`;
  }).join("")}</div>
  ${A.items.some((i) => i.g) ? '<div class="c"><b>✨ Ada kilau gavel di dalam gudang ini!</b></div>' : ""}
  <div class="c">Terlihat dari pintu (${Math.min(terlihat, A.items.length)}/${A.items.length} barang):${A.items
    .slice(0, terlihat)
    .map((i) => `<div style="color:${R[i.r][1]}">${name(i)}</div>`)
    .join("")}</div>`;
  } else {
    h += `<div class="c notice" role="status" aria-live="polite">${msg}</div>`;
    if (view == "lelang") {
      if (!S.tut && S.stat.menang === 0)
        h += `<div class="c tut-box"><div class="row"><b>🧭 Panduan singkat</b>${btn("tutTutup", "Mengerti", 0, "s")}</div><small>1. Ketuk <b>Lapak Rongsok</b> untuk ikut lelang pertamamu.<br>2. Tawar atau gertak rival; jika tak ada yang menyanggupi, kamu langsung menang.<br>3. Pajang barang di tab <b>Toko</b> untuk untung, atau <b>Titip Lelang</b> barang Langka+.<br>4. Kumpulkan koin untuk <b>Gacha</b> & lengkapi <b>Index</b> untuk bonus permanen.</small></div>`;
      h +=
        kartuLuck() +
        cerita() +
        `<div class="c"><b style="font-size:20px">Total Net Worth ${$(w)}</b>${[
          ["Uang tunai", S.cash],
          ["Barang di gudang", jumlah(S.inv)],
          ["Etalase", jumlah(S.shelf)],
          ["Museum", jumlah(S.museum)],
          ["Kendaraan", nilaiVH()],
        ]
          .map(
            ([n, v]) =>
              `<div class="row"><small>${n}</small><small>${$(v)}</small></div>`,
          )
          .join("")}</div>`;
      if (loot.length)
        h += `<div class="g">${loot.map((i, j) => `<div class="c pop" style="border-color:${R[i.r][1]};animation-delay:${j * 0.15}s">${tag(i)}</div>`).join("")}</div>`;
      const tile = (a, e, n, sub, off) =>
          `<button class="s tile" data-a="${a}" ${off ? "disabled" : ""}><span class="ic">${e}</span><b>${n}</b><small>${sub}</small></button>`,
        pk = Math.max(0, V.filter((v) => w >= v.need).length - 1),
        gavelHint = GV.slice(1)
          .map((g, i) => `${g[0].slice(6)} v${MIN_VENUE_GAVEL[i + 1]}`)
          .join(", ");
      h += `<small>${EV[ev()]}. Kendaraanmu ${VH[S.veh][0]}, ketuk tujuan.</small><div class="row" style="margin:6px 0">${["Kota", "Petualangan", "Angkasa", "Kosmik"].map((n, x) => btn("wil:" + x, n, 0, x == wil ? "" : "s")).join("")}</div><div class="c"><b>🎮 Mode lelang</b><div class="row">${["normal", "cepat", "pekan"].map((m) => btn("mode:" + m, m == "normal" ? "Biasa" : m == "cepat" ? "⚡ Cepat" : "🎉 Akhir Pekan", m == "pekan" && !akhirPekan(), modeLelang == m ? "" : "s")).join("")}</div><small>${MODE_LELANG[modeLelang].info || "Mode standar 50 detik."}${modeLelang == "pekan" && !akhirPekan() ? " (Hanya buka Sabtu–Minggu; pilih mode lain dulu.)" : ""}</small></div><div class="c" id="gavelBox" tabindex="-1"><b>🔨 Pilih gavel</b><div class="row" role="group" aria-label="Pilih gavel" style="justify-content:flex-start">${GV.map(
        (g, n) => {
          const ada = !n || S.palu.includes(n),
            on = n == pilih;
          return `<button type="button" data-a="gavel:${n}" class="${on ? "" : "s"}" ${ada ? "" : "disabled"} aria-pressed="${on}">${ada ? "" : "🔒 "}${g[0].slice(6)}</button>`;
        },
      ).join(
        "",
      )}</div><small>${pilih ? isiGavel(pilih) + ". Biaya " + GV[pilih][3] + "× harga awal venue" + (skillLv("diskon") ? " (sudah diskon skill)." : ".") + " Uang harus cukup untuk biaya gavel + tawaran awal." : "Gavel ditemukan di gudang berkilau. Minimal venue: " + gavelHint + "."}</small>${
        pilih
          ? `<small>${(() => {
              const vc = V[Math.min(1, V.length - 1)] || V[0],
                f = feeGavel(vc, pilih),
                a = awalLelang(vc, 0),
                sisa = f + a - S.cash;
              return sisa <= 0
                ? "✓ Uang cukup untuk " +
                    GV[pilih][0] +
                    " + tawaran awal di " +
                    vc.n +
                    "."
                : "⚠ Uang belum cukup untuk " +
                    GV[pilih][0] +
                    " + tawaran awal di " +
                    vc.n +
                    " (butuh " +
                    $(f + a) +
                    ", kurang " +
                    $(sisa) +
                    "). Pilih gavel lain atau kumpulkan uang.";
            })()}</small>`
          : ""
      }</div><div class="g venue-grid">${V.map((v, k) => {
        if (((k / 6) | 0) != wil) return "";
        const awalV = awalLelang(v, 0);
        return tile(
          "go:" + k,
          v.e,
          v.n,
          w < v.need
            ? "🔒 " + $(v.need)
            : $(awalV) + ", Index " + found(k) + "/" + v.l.length,
          w < v.need || S.cash < awalV,
        );
      }).join("")}${tile("polisi:" + pk, "🚓", "Lelang Polisi", "Berisiko: banyak palsu", w < 6000 || S.cash < awalLelang(V[pk], 1))}${tile("bos:" + pk, "👹", "Lelang Bos", Date.now() < S.bosT ? "Kembali " + Math.ceil((S.bosT - Date.now()) / 6e4) + " mnt lagi" : "Mulai " + $(awalLelang(V[pk], 2)) + ", +20 koin", w < 1200 || S.cash < awalLelang(V[pk], 2) || Date.now() < S.bosT)}${tile("tab:toko", "🏪", "Tokomu", "Level " + lvl())}${tile("tab:up", "🔧", "Bengkel", "Kendaraan & upgrade")}</div>`;
      if (S.cash < 20 && !S.inv.length && !S.shelf.length)
        h += btn("kerja", "Kerja angkut barang (+$25)");
    }
    if (view == "toko") {
      h += kartuPasar() + kartuKas();
      const o = S.order,
        have = S.inv.findIndex(
          (i) => i.k == o.k && i.b == o.b && !i.f && !i.palsu && !i.lk && !i.s,
        );
      h += `<div class="c"><b>Pesanan kolektor: ${o.b}</b><small>Dari ${V[o.k].n}, dibayar ${$(o.p)} (mutasi menambah bayaran)</small><div class="row">${btn("kirim:" + have, "Kirim", have < 0)}${btn("ganti", "Ganti (" + $(o.p * 0.05) + ")", S.cash < o.p * 0.05, "s")}</div>${S.inv.some((i) => (i.f || i.palsu) && i.k == o.k && i.b == o.b) ? '<small class="warn">Barang palsu tidak bisa dikirim ke pesanan kolektor.</small>' : ""}</div>`;
      if (offer)
        h += `<div class="c">Pembeli menawar <b>${$(offer.p)}</b> untuk ${name(offer.i)}.<div class="row">${btn("ya", "Terima")}${btn("tidak", "Tolak", 0, "s")}</div></div>`;
      h +=
        `<small>Toko level ${lvl()}, reputasi ${S.rep}. Pembeli VIP muncul mulai level 2.</small>${museum()}${kartuKol()}<h2>Etalase ${S.shelf.length}/${slots()}</h2>` +
        (S.shelf
          .map(
            (i, j) =>
              `<div class="c">${tag(i)}<div class="row">${btn("min:" + j, "−10%", 0, "s")}<b>${$(i.p)}</b>${btn("plus:" + j, "+10%", 0, "s")}${btn("tarik:" + j, "Tarik", 0, "s")}</div></div>`,
          )
          .join("") || "<small>Pajang barang supaya pembeli datang.</small>");
      const invList = daftarInvTersortir();
      h +=
        `<h2>Gudang ${S.inv.length}/${cap()}</h2>${filter()}<div class="row" style="justify-content:flex-start;margin:4px 0">${[1, 2, 3].map((n) => btn("obral:" + n, "Jual ≤ " + R[n - 1][0], !S.inv.some((i) => boleh(i, n)), "s")).join(" ")} ${btn("isi", "Pajang otomatis", !S.inv.length || S.shelf.length >= slots())}</div>` +
        (invList
          .slice(0, batas)
          .map(
            ({ i, idx: j }) =>
              `<div class="c">${tag(i)}<div class="row">${!i.lk && !i.s && !i.palsu ? btn("pajang:" + j, "Pajang", S.shelf.length >= slots()) : i.palsu ? `<span class="pill bad" style="align-self:center">Palsu</span>` : ""}${i.lk || i.s ? `<span class="pill lock" style="align-self:center">${i.lk ? "🔒 Terkunci" : "🔐 Brankas"}</span>` : ""}${i.r >= 2 && !i.lk && !i.s && !i.palsu ? btn("titip:" + j, "📣 Lelang", 0, "s") : ""}${i.m == 1 || i.m == 2 ? btn("cuci:" + j, "Bersihkan " + $(i.v * 0.15), S.cash < i.v * 0.15 || i.lk || i.s || i.palsu, "s") : ""}${i.r > 2 && !i.s && !i.lk && !i.palsu ? btn("pamer:" + j, "Pamerkan", S.museum.length >= museumCap(), "s") : ""}${i.s && !i.lk ? btn("buka:" + j, "Buka " + $(i.v * 0.3), S.cash < i.v * 0.3) : ""}${i.r > 2 && i.b && !i.ok && !i.palsu && !i.lk && !i.s ? btn("cek:" + j, "Periksa " + $(i.v * 0.05), S.cash < i.v * 0.05, "s") : ""}${btn("cepat:" + j, i.palsu ? "🗑️ Buang palsu" : "Jual " + (i.f ? "cepat " : "") + $(i.v * (i.f ? 0.1 : 0.6)), i.lk || i.s, "s")}${btn("kunci:" + j, i.lk ? "🔒 Buka" : "🔓 Kunci", 0, "s")}${i.b && !i.lk && !i.s && !i.palsu && !i.f && naik(i.m) && kembar(i).length >= 3 ? btn("lebur:" + j, "Lebur 3 → " + M[naik(i.m)][0]) : ""}</div></div>`,
          )
          .join("") || (S.inv.length ? "<small>Tidak ada barang yang cocok dengan filter.</small>" : "<small>Kosong. Menangkan lelang dulu.</small>")) +
        (invList.length > batas
          ? `<div style="margin-top:8px">${btn("lagi", "Tampilkan lebih banyak (" + (invList.length - batas) + " lagi)", 0, "s")}</div>`
          : "");
    }
    if (view == "index") {
      const v = V[iv],
        totFound = V.reduce((a, x, k) => a + found(k), 0),
        totItems = V.reduce((a, x) => a + x.l.length, 0);
      h +=
        `<div class="c"><b>Total Koleksi Global: ${totFound}/${totItems} (${Math.round((totFound / totItems) * 100)}%)</b>${meter((totFound / totItems) * 100)}<small>Bonus harga jual dari Index lengkap: +${Math.round(V.filter((x, k) => found(k) == x.l.length).length * 10)}%.</small></div>` +
        `<div class="idx-venues">${V.map((x, k) => btn("iv:" + k, x.e, 0, k == iv ? "" : "s")).join("")}</div><h2>${v.n}: ${found(iv)}/${v.l.length}</h2>${meter((found(iv) / v.l.length) * 100)}<div class="row" style="justify-content:flex-start;margin:6px 0">${[
          ["semua", "Semua"],
          ["ada", "Ditemukan"],
          ["belum", "Belum"],
        ]
          .map(([id, lb]) => btn("idxF:" + id, lb, 0, idxFilter == id ? "" : "s"))
          .join("")}</div><small>Index venue lengkap = harga beli pembeli +10% permanen. Bonus jual saat ini +${Math.round((bonus() - 1) * 100)}%.</small>${miles(iv)}${sets()}<div class="g">` +
        v.l
          .map((n, j) => {
            const r = R[Math.floor((j * 6) / v.l.length)],
              f = S.idx[iv + n];
            if (idxFilter === "ada" && !f) return "";
            if (idxFilter === "belum" && f) return "";
            return `<div class="c" style="border-color:${r[1]}"><b>${f ? n : "???"}</b><small>${r[0]}${f ? ", mutasi " + f.length + "/" + M.length : ""}</small></div>`;
          })
          .join("") +
        "</div>";
    }
    if (view == "misi") {
      daily();
      const hadiah = Math.round(300 + worth() * 0.03);
      h +=
        statistik() +
        `<h2>Misi harian</h2>` +
        MS.map(([k, n, t]) => {
          const p = Math.min(t, S.stat[k] - S.day.base[k]);
          return `<div class="c row"><div><b>${n}</b><small>${p}/${t}</small></div>${btn("klaim:" + k, S.day.got[k] ? "Selesai" : $(hadiah), p < t || S.day.got[k])}</div>`;
        }).join("") +
        `<h2>Pencapaian (${Object.keys(S.ach || {}).length}/${AC.length})</h2>` +
        AC.map(
          ([n, , c], j) =>
            `<div class="c">${S.ach[j] ? "🏆" : "🔒"} <b>${n}</b><small>Hadiah ${$(c)}</small></div>`,
        ).join("") +
        kartuPrestise() +
        papanRekor();
    }
    if (view == "gacha") h += gacha();
    if (view == "up")
      h +=
        VH.map(
          ([e, n, c, x], j) =>
            `<div class="c row"><div><b>${e} ${n}</b><small>Gudang +${x}, lebih cepat</small></div>${btn("beli:" + j, j <= S.veh ? "Dimiliki" : $(c), j != S.veh + 1 || S.cash < c)}</div>`,
        ).join("") +
        `<div class="c"><b>🏷️ ${eventDiskon().n}</b><small>${eventDiskon().d}${eventDiskon().id != "none" ? " Sisa " + eventDiskon().menit + " menit." : ""}</small></div>` +
        UP.map(([id, n, d, c, max]) => {
          const l = S[id],
            p = biayaUpgrade(id);
          return `<div class="c row"><div><b>${n}</b><small>${d}, level ${l}/${max}${id == "rak" ? " • etalase " + slots() + " slot" : ""}${eventDiskon().id == "bengkel" ? " • diskon 20%" : ""}</small></div>${btn("up:" + id + ":" + p, l >= max ? "Penuh" : $(p), l >= max || S.cash < p)}</div>`;
        }).join("") +
        `<div class="c">Daftar mutasi: ${M.slice(1)
          .map((m) => m[0] + " ×" + m[1])
          .join(", ")}</div>` +
        extra() +
        btn("reset", sure ? "Yakin? Ketuk lagi" : "Mulai dari awal", 0, "s");
  }
  const bisaKlaim =
    !!S.day &&
    MS.some(([k, n, t]) => !S.day.got[k] && S.stat[k] - S.day.base[k] >= t);
  h +=
    A || JUAL || trip
      ? ""
      : `<nav aria-label="Menu utama">${[
          ["lelang", "🔨", "Lelang"],
          ["toko", "🏪", "Toko"],
          ["index", "📚", "Index"],
          ["gacha", "🎰", "Gacha"],
          ["misi", "🎯", "Misi"],
          ["up", "🔧", "Upgrade"],
        ]
          .map(([id, ic, lb]) => {
            const on = view == id;
            return `<button type="button" data-a="tab:${id}" class="${on ? "" : "s"}" ${on ? 'aria-current="page"' : ""}><span class="ic" aria-hidden="true">${ic}</span><span>${lb}</span>${(id == "toko" && offer) || (id == "misi" && (bisaKlaim || skillPoin() > 0)) ? '<i class="dot" aria-label="ada kabar baru"></i>' : ""}</button>`;
          })
          .join("")}</nav>`;
  app.innerHTML = h;
  if (prevScroll >= 0) {
    try {
      window.scrollTo(0, prevScroll);
    } catch (_) {}
  }
  animasiKe(S.cash, w);
  simpan("render");
}
