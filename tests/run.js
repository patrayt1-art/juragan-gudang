/* Automated smoke & unit tests for Juragan Gudang (zero dependencies).
 * Run: node tests/run.js
 */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const ORDER = [
  "data",
  "save",
  "state",
  "utils",
  "ui",
  "fx",
  "gacha",
  "lelang",
  "toko",
  "museum",
  "misi",
  "render",
  "actions",
  "events",
  "main",
];

function makeEl(id = "") {
  return {
    id,
    innerHTML: "",
    textContent: "",
    value: "",
    style: {},
    className: "",
    title: "",
    children: [],
    dataset: {},
    classList: { add() {}, remove() {}, toggle() {} },
    addEventListener() {},
    appendChild(el) { this.children.push(el); },
    append() {},
    remove() {},
    focus() {},
    scrollIntoView() {},
    setSelectionRange() {},
    querySelector() { return null; },
    get firstElementChild() { return this.children[0] || null; },
  };
}

const storageMap = new Map();
const elements = new Map();
["app", "toasts", "modalRoot", "sv", "cash", "worth", "t", "timerTeks"].forEach((id) =>
  elements.set(id, makeEl(id)),
);
const intervals = [];
const listeners = {};
const sandbox = {
  console,
  Math,
  Date,
  JSON,
  Array,
  Object,
  String,
  Number,
  Boolean,
  Set,
  Map,
  RegExp,
  Error,
  URL,
  encodeURIComponent,
  decodeURIComponent,
  btoa: (s) => Buffer.from(s, "binary").toString("base64"),
  atob: (s) => Buffer.from(s, "base64").toString("binary"),
  setTimeout: () => 0,
  clearTimeout: () => {},
  setInterval: (fn) => { intervals.push(fn); return intervals.length; },
  clearInterval: () => {},
  scrollTo: () => {},
  addEventListener: (ev, fn) => { listeners[ev] = fn; },
  matchMedia: () => ({ matches: false, addEventListener() {} }),
  location: { protocol: "file:", hostname: "" },
  navigator: { vibrate: () => {} },
  localStorage: {
    getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => storageMap.set(k, String(v)),
    removeItem: (k) => storageMap.delete(k),
    get jg() { return storageMap.get("jg"); },
    set jg(v) { storageMap.set("jg", String(v)); },
  },
  document: {
    hidden: false,
    activeElement: null,
    documentElement: { dataset: {}, style: {} },
    body: { classList: { add() {}, remove() {} }, append() {} },
    getElementById: (id) => elements.get(id) || null,
    createElement: () => makeEl(),
    addEventListener: () => {},
  },
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
const ctx = vm.createContext(sandbox);

for (const name of ORDER) {
  const file = path.join(root, "js", name + ".js");
  const code = fs.readFileSync(file, "utf8");
  vm.runInContext(code, ctx, { filename: file });
}

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log("PASS:", name);
}

test("24 venues across 4 full regions (6 each)", () => {
  assert.strictEqual(vm.runInContext("V.length", ctx), 24);
  for (let w = 0; w < 4; w++) {
    const count = vm.runInContext(`V.filter((_, k) => ((k / 6) | 0) === ${w}).length`, ctx);
    assert.strictEqual(count, 6, `Wilayah ${w} must have 6 venues`);
  }
  assert.strictEqual(vm.runInContext("GV.length", ctx), vm.runInContext("MIN_VENUE_GAVEL.length", ctx));
});

test("Each new venue has 48 unique items", () => {
  for (let k = 20; k < 24; k++) {
    const n = vm.runInContext(`new Set(V[${k}].l).size`, ctx);
    assert.strictEqual(n, 48, `Venue ${k} should have 48 unique items`);
  }
});

test("Old rev:3 save loads cleanly with defaults for v4 fields", () => {
  const old = {
    cash: 12345,
    inv: [],
    shelf: [],
    rak: 50,
    pres: 2,
    rev: 3,
  };
  const cleaned = vm.runInContext(`bersihkanSave(${JSON.stringify(old)})`, ctx);
  assert.strictEqual(cleaned.cash, 12345);
  assert.strictEqual(cleaned.rak, 50);
  assert.strictEqual(cleaned.rev, 4);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(cleaned.skill)), {});
  assert.deepStrictEqual(JSON.parse(JSON.stringify(cleaned.log)), []);
  assert.strictEqual(cleaned.tut, 0);
});

test("Skill tree prestise validation & slot bonus works", () => {
  const save = {
    cash: 500,
    inv: [],
    shelf: [],
    pres: 2,
    skill: { hemat: 1, nego: 1 },
  };
  const cleaned = vm.runInContext(`bersihkanSave(${JSON.stringify(save)})`, ctx);
  assert.strictEqual(cleaned.skill.hemat, 1);
  assert.throws(() =>
    vm.runInContext(`bersihkanSave(${JSON.stringify({ cash: 100, inv: [], pres: 1, skill: { nego: 2 } })})`, ctx),
  );
  vm.runInContext("S = fresh(); S.pres = 2; S.skill = { hemat: 2, nego: 1, hoki: 1, diskon: 2, kurator: 1 };", ctx);
  assert.strictEqual(vm.runInContext("cap()", ctx), 8 + 20);
  assert.strictEqual(vm.runInContext("slots()", ctx), 3 + 10);
  assert.strictEqual(vm.runInContext("skillPoin()", ctx), 0);
});

test("Fake item (i.palsu) can be discarded via cepat handler", () => {
  vm.runInContext(`
    S = fresh();
    S.cash = 100;
    S.inv = [{ k: 0, b: V[0].l[0], r: 0, m: 0, v: 50, f: 1, ok: 1, palsu: 1 }];
    view = "toko";
    render();
  `, ctx);
  assert.ok(elements.get("app").innerHTML.includes("Buang palsu"));
  assert.ok(!elements.get("app").innerHTML.includes('data-a="cepat:0" disabled'));
  vm.runInContext(`app.onclick({ target: { dataset: { a: "cepat:0" }, closest() { return this; } } });`, ctx);
  assert.strictEqual(vm.runInContext("S.inv.length", ctx), 0);
  assert.strictEqual(vm.runInContext("S.cash", ctx), 100);
});

test("Gacha coin error message uses coin number without dollar sign", () => {
  vm.runInContext(`S = fresh(); S.koin = 0; aksi("gacha", "1");`, ctx);
  const m = vm.runInContext("msg", ctx);
  assert.ok(m.includes("koin") && !m.includes("$"), `Unexpected msg: ${m}`);
});

test("Gavel hint includes Gavel Bintang and Gavel Waktu", () => {
  vm.runInContext(`S = fresh(); view = "lelang"; pilih = 0; render();`, ctx);
  const html = elements.get("app").innerHTML;
  assert.ok(html.includes("Bintang v15"), "Should mention Bintang v15");
  assert.ok(html.includes("Waktu v16"), "Should mention Waktu v16");
});

test("Full auction, tactics (intip & beku), reverse auction, and ledger work", () => {
  vm.runInContext(`
    S = fresh();
    S.cash = 50000;
    S.pres = 1;
    S.inv = [];
    mulai(0, 0, "normal");
  `, ctx);
  assert.ok(vm.runInContext("!!A", ctx));
  vm.runInContext(`aksi("beku");`, ctx);
  assert.strictEqual(vm.runInContext("A.beku", ctx), 1);
  assert.ok(vm.runInContext("A.freezeT > Date.now()", ctx));
  vm.runInContext(`aksi("intip");`, ctx);
  assert.strictEqual(vm.runInContext("A.intip", ctx), 1);
  assert.ok(vm.runInContext("S.log.length > 0", ctx));

  // Reverse auction (Titip Lelang)
  vm.runInContext(`
    A = null;
    S.inv = [{ k: 1, b: V[1].l[7], r: 4, m: 3, v: 5000 }];
    mulaiJual(0);
  `, ctx);
  assert.ok(vm.runInContext("!!JUAL", ctx));
  vm.runInContext(`render();`, ctx);
  assert.ok(elements.get("app").innerHTML.includes("Titip Lelang Barang"));
  vm.runInContext(`JUAL.lead = "Bang Jago"; JUAL.bid = 8888; selesaiJual(true);`, ctx);
  assert.strictEqual(vm.runInContext("JUAL", ctx), null);
  assert.ok(vm.runInContext("S.cash >= 50000", ctx));
});

test("All tabs render cleanly without errors", () => {
  for (const tab of ["lelang", "toko", "index", "gacha", "misi", "up"]) {
    vm.runInContext(`view = "${tab}"; render();`, ctx);
    assert.ok(elements.get("app").innerHTML.length > 100, `Tab ${tab} rendered empty`);
  }
});

console.log(`\nALL ${passed} TESTS PASSED!`);
