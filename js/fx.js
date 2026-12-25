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
function nada(f, d = 0.09, tipe = "triangle", vol = 0.09, delay = 0) {
  if (S.mute) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = ac || new AC();
    if (ac.state === "suspended") ac.resume?.();
    const t0 = ac.currentTime + delay,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = tipe;
    o.frequency.setValueAtTime(f, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g).connect(ac.destination);
    o.start(t0);
    o.stop(t0 + d + 0.02);
  } catch (e) {}
}
function bunyi(f, d = 0.09) {
  nada(f, d, "triangle", 0.08, 0);
  getar(18);
}
function sfx(jenis) {
  if (jenis === "bid") {
    nada(340, 0.07, "triangle", 0.08, 0);
    nada(460, 0.09, "sine", 0.07, 0.05);
    getar(18);
  } else if (jenis === "rival") {
    nada(210, 0.08, "sawtooth", 0.04, 0);
  } else if (jenis === "win") {
    [523, 659, 784].forEach((f, n) => nada(f, 0.16, "triangle", 0.08, n * 0.07));
    getar([15, 25, 15]);
  } else if (jenis === "sell") {
    nada(740, 0.08, "sine", 0.07, 0);
    nada(988, 0.14, "sine", 0.07, 0.06);
    getar(12);
  } else if (jenis === "freeze") {
    nada(880, 0.1, "sine", 0.06, 0);
    nada(660, 0.14, "sine", 0.06, 0.08);
    nada(1174, 0.18, "sine", 0.05, 0.16);
    getar(25);
  } else if (jenis === "perk") {
    [440, 554, 659, 880].forEach((f, n) => nada(f, 0.14, "triangle", 0.07, n * 0.06));
    getar(22);
  } else if (jenis === "error") {
    nada(165, 0.14, "sawtooth", 0.05, 0);
    nada(130, 0.16, "sawtooth", 0.05, 0.08);
    getar(35);
  } else {
    bunyi(420, 0.06);
  }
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
