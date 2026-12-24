/* MAIN
 * Autosave, simpan saat tab disembunyikan/keluar, dan render pertama.
 */

setInterval(() => {
  if (!document.hidden) simpan("autosave");
}, 5000);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) simpan("sembunyi");
});
addEventListener("pagehide", () => simpan("keluar"));
daily();
render();
