/* MAIN
 * Tema awal, reset animasi uang, autosave, simpan saat tab
 * disembunyikan/keluar, dan render pertama.
 */

resetTampilUang();
applyTheme();
if (typeof matchMedia === "function") {
  try {
    matchMedia("(prefers-color-scheme: dark)").addEventListener?.(
      "change",
      () => {
        if ((S.theme || 0) === 0) applyTheme();
      },
    );
  } catch (e) {}
}
setInterval(() => {
  if (!document.hidden) simpan("autosave");
}, 5000);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) simpan("sembunyi");
});
addEventListener("pagehide", () => simpan("keluar"));
daily();
render();
if (
  typeof navigator !== "undefined" &&
  "serviceWorker" in navigator &&
  (location.protocol === "https:" ||
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1")
) {
  addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
