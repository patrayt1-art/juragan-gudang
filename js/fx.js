/* EFEKS SUARA, GETAR & VISUAL
 * AudioContext, bunyi, getar (bisa dimatikan), animasi angka uang naik,
 * dan buka() untuk hadiah/kilau legendaris.
 */

let ac;
let _tampilUang = null,
  _tampilWorth = null,
  _rafUang = 0;

function getar(ms = 25) {
  if (S.vib === 0 || S.vib === false) return;
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function")
      navigator.vibrate(ms);
  } catch (e) {}
}
function bunyi(f, d = 0.09) {
  if (S.mute) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = ac || new AC();
    if (ac.state === "suspended") ac.resume?.();
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.type = "square";
    o.frequency.value = f;
    g.gain.setValueAtTime(0.08, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + d);
  } catch (e) {}
  getar(20);
}

function resetTampilUang() {
  _tampilUang = null;
  _tampilWorth = null;
  if (_rafUang && typeof cancelAnimationFrame === "function") {
    cancelAnimationFrame(_rafUang);
  }
  _rafUang = 0;
}
function animasiKe(cash, w) {
  const ce = document.getElementById("cash"),
    we = document.getElementById("worth");
  const mulaiC = _tampilUang === null ? cash : _tampilUang,
    mulaiW = _tampilWorth === null ? w : _tampilWorth;
  _tampilUang = cash;
  _tampilWorth = w;
  if (_rafUang && typeof cancelAnimationFrame === "function") {
    cancelAnimationFrame(_rafUang);
    _rafUang = 0;
  }
  const naik = cash > mulaiC || w > mulaiW,
    beda = cash !== mulaiC || w !== mulaiW;
  if (
    !naik ||
    !beda ||
    typeof requestAnimationFrame !== "function" ||
    document.hidden
  ) {
    if (ce) ce.textContent = $(cash);
    if (we) we.textContent = $(w);
    if (naik && ce) {
      ce.classList.remove("bump");
      void ce.offsetWidth;
      ce.classList.add("bump");
    }
    return;
  }
  const t0 =
    typeof performance !== "undefined" ? performance.now() : Date.now();
  if (ce) {
    ce.classList.remove("bump");
    void ce.offsetWidth;
    ce.classList.add("bump");
  }
  const langkah = (t) => {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now(),
      k = Math.min(1, (now - t0) / 420),
      e = 1 - (1 - k) ** 3;
    const c2 = document.getElementById("cash"),
      w2 = document.getElementById("worth");
    if (c2) c2.textContent = $(mulaiC + (cash - mulaiC) * e);
    if (w2) w2.textContent = $(mulaiW + (w - mulaiW) * e);
    if (k < 1) _rafUang = requestAnimationFrame(langkah);
    else {
      _rafUang = 0;
      if (c2) c2.textContent = $(cash);
      if (w2) w2.textContent = $(w);
    }
  };
  _rafUang = requestAnimationFrame(langkah);
}

function buka(got) {
  bunyi(90, 0.3);
  getar([15, 30, 15]);
  const d = document.createElement("div");
  d.className = "ov shut";
  document.body.append(d);
  setTimeout(() => d.remove(), 1400);
  if (got.some((i) => i.r == 5)) {
    [523, 659, 784, 1047].forEach((f, n) =>
      setTimeout(() => bunyi(f, 0.2), n * 130),
    );
    for (let n = 0; n < 50; n++) {
      const c = document.createElement("i");
      c.className = "kf";
      c.style.cssText = `left:${Math.random() * 100}vw;background:${any(R)[1]};animation-delay:${Math.random()}s`;
      document.body.append(c);
      setTimeout(() => c.remove(), 3500);
    }
  }
}
