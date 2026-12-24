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

const price = (x) =>
  Math.ceil(A.lead ? A.bid * x + 1 : A.bid * (x > 1.2 ? x : 1));

const extra = () =>
  `<div class="c">${btn("mute", S.mute ? "🔇 Suara mati" : "🔊 Suara nyala", 0, "s")}</div><div class="c"><b>Pindahkan progres</b><textarea id="kode" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Kode save" placeholder="Tempel kode save di sini">${esc(kode)}</textarea><div class="row">${btn("ekspor", "Buat kode")}${btn("impor", "Muat kode", 0, "s")}</div><small>Kode memuat uang, gudang, etalase, index, kendaraan, pencapaian, dan prestise. Kode tidak valid ditolak tanpa mengubah progres. Memuat kode akan menimpa progres sekarang.</small></div>`;
