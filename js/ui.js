/* UI UMUM
 * Toast, dialog modal, peringatan dana/gavel kurang, harga tawaran,
 * dan panel pindahkan progres (ekspor/impor).
 */

function toast(teks, tipe = "ok") {
  const box = document.getElementById("toasts");
  if (!box || !teks) return;
  while (box.children.length >= 3) box.firstElementChild.remove();
  const d = document.createElement("div");
  d.className = "toast " + tipe;
  d.textContent = teks;
  box.appendChild(d);
  setTimeout(() => {
    d.classList.add("out");
    setTimeout(() => d.remove(), 220);
  }, 2800);
}
function infoToast(html) {
  if (!html) return;
  const d = document.createElement("div");
  d.innerHTML = html;
  const t = (d.textContent || "").replace(/\s+/g, " ").trim();
  toast(
    t,
    /(tidak|gagal|palsu|kurang|kunci|belum cukup|dibatalkan)/i.test(t)
      ? "error"
      : "ok",
  );
}

function tutupDialog() {
  const r = document.getElementById("modalRoot");
  if (r) r.innerHTML = "";
  document.body.classList.remove("dialog-open");
  dialogAktif = 0;
}
function dialog(judul, isi, tombol) {
  const r = document.getElementById("modalRoot");
  if (!r) return;
  dialogAktif = 1;
  r.innerHTML = `<div class="modal-back" data-m="back"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mJudul"><h2 id="mJudul">${judul}</h2><p>${isi}</p><div class="row">${tombol.map(([t, a, c = ""]) => `<button type="button" class="${c}" data-m="${a}">${t}</button>`).join("")}</div></div></div>`;
  document.body.classList.add("dialog-open");
  setTimeout(() => r.querySelector(".modal button")?.focus(), 30);
}
function peringatanDana(k, pol, c) {
  const v = V[k],
    kurang = c.fee + c.awal - S.cash,
    nm = pol == 2 ? "Lelang Bos" : pol == 1 ? "Lelang Polisi" : v.n,
    detail = `${nm} butuh tawaran awal <b>${$(c.awal)}</b>${c.g ? ` + biaya <b>${GV[c.g][0]}</b> <b>${$(c.fee)}</b>` : ""} = <b>${$(c.fee + c.awal)}</b>.\nUangmu <b>${$(S.cash)}</b>, kurang <b>${$(kurang)}</b>. Gavel Kayu <b>tidak</b> dipakai diam-diam.`;
  if (c.g)
    dialog(
      "Gavel tidak cukup",
      detail +
        "<br><br>Pilih gavel lain yang terjangkau (atau Gavel Kayu), lalu ketuk venue lagi. Atau batalkan.",
      [
        ["Ganti gavel", "ganti"],
        ["Batalkan", "batal", "s"],
      ],
    );
  else
    dialog(
      "Uang belum cukup",
      detail + "<br><br>Kumpulkan uang dulu atau pilih venue yang lebih murah.",
      [["Mengerti", "tutup"]],
    );
}
let dialogAktif = 0;

const THEME_N = ["Otomatis", "Terang", "Gelap"];
function applyTheme() {
  const root = document.documentElement,
    t = S.theme || 0;
  if (t === 1) {
    root.dataset.theme = "light";
    root.style.colorScheme = "light";
  } else if (t === 2) {
    root.dataset.theme = "dark";
    root.style.colorScheme = "dark";
  } else {
    delete root.dataset.theme;
    root.style.colorScheme = "";
  }
}
const waktuLokal = (t) => {
  try {
    const d = new Date(t);
    return (
      d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" }) +
      " " +
      d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
    );
  } catch (e) {
    return new Date(t).toLocaleString();
  }
};

const price = (x) =>
  Math.ceil(A.lead ? A.bid * x + 1 : A.bid * (x > 1.2 ? x : 1));

const extra = () =>
  `<div class="c"><b>⚙️ Pengaturan</b><small>Tema: ${THEME_N[S.theme || 0]}${(S.theme || 0) === 0 ? " (ikuti mode sistem)" : ""} • Suara: ${S.mute ? "mati" : "nyala"} • Getar: ${S.vib === 0 ? "mati" : "nyala"}</small><div class="row">${btn("tema", "🎨 Tema: " + THEME_N[S.theme || 0], 0, "s")}${btn("mute", S.mute ? "🔇 Suara mati" : "🔊 Suara nyala", 0, "s")}${btn("vib", S.vib === 0 ? "📴 Getar mati" : "📳 Getar nyala", 0, "s")}</div><small>Mode Otomatis mengikuti tema terang/gelap perangkat. Animasi angka uang naik aktif saat pemasukan.</small></div>` +
  `<div class="c"><b>💾 Backup otomatis (5 slot)</b><small>Save dibackup berkala (paling cepat tiap 60 detik saat berubah) dan sebelum impor, prestise, atau reset. Slot 1 paling baru.</small><div class="row">${btn("backup", "Buat backup sekarang", 0, "s")}</div>${daftarBackup()
    .map(
      (b) =>
        `<div class="row backup-row"><small>Slot ${b.slot} • ${waktuLokal(b.t)} • ${$(b.cash)} • Prestise ${b.pres}${b.musLv ? " • Museum Lv" + b.musLv : ""}</small>${btn("pulihkan:" + b.slot, "Pulihkan", 0, "s")}</div>`,
    )
    .join("") || "<small>Belum ada backup tersimpan. Tekan tombol di atas untuk membuatnya sekarang.</small>"}</div>` +
  `<div class="c"><b>☁️ Sinkron opsional (aman)</b><small id="syncStatus" role="status">${esc(statusSyncTeks())}</small><input id="syncUrl" type="url" inputmode="url" autocomplete="off" spellcheck="false" aria-label="URL endpoint sinkron" placeholder="https://backend-kamu/sync" value="${esc(bacaSyncCfg().url)}"><div class="row">${btn("syncSimpan", "Simpan & Sinkron")}${btn("syncUlang", "Sinkron ulang", 0, "s")}</div><small>Opsional, tanpa backend game tetap lokal dan tidak error. Bila URL diisi, data dikirim POST JSON saat online; gagal/timeout tidak mengubah save.</small></div>` +
  `<div class="c"><b>📦 Pindahkan progres</b><textarea id="kode" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Kode save" placeholder="Tempel kode save di sini">${esc(kode)}</textarea><div class="row">${btn("ekspor", "Buat kode")}${btn("impor", "Muat kode", 0, "s")}</div><small>Kode memuat uang, gudang, etalase, index, kendaraan, pencapaian, prestise, museum, dan preferensi. Kode tidak valid ditolak tanpa mengubah progres. Memuat kode akan menimpa progres sekarang (backup dibuat otomatis).</small></div>`;
