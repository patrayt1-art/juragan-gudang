/* EFEK SUARA & VISUAL
 * AudioContext, bunyi, dan buka() untuk hadiah/kilau legendaris.
 */

let ac;

function bunyi(f, d = 0.09) {
  if (S.mute) return;
  try {
    ac = ac || new AudioContext();
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.type = "square";
    o.frequency.value = f;
    g.gain.setValueAtTime(0.08, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + d);
    navigator.vibrate?.(25);
  } catch (e) {}
}
function buka(got) {
  bunyi(90, 0.3);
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
