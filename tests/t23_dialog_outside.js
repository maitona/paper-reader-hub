// 「設定」「教材」「保存」の画面を、外（暗くした所）を押して閉じる（1.3.2）。
//   1. 外で押して外で離す → 閉じる（設定は保存しない。「閉じる」ボタンと同じ）
//   2. 枠の中（余白・スクロールバー）を押す → 閉じない
//   3. 中で押し始めて外で離す（文字を選ぶ・スクロールで指がはみ出す）→ 閉じない
//   4. 中のボタンや入力欄を押す → 閉じない
// jsdom は大きさを持たないので、ダイアログの枠を (100,100)〜(400,500) と決めて押す場所を作る。
"use strict";
const fs = require("fs"), path = require("path");
const { IDBFactory } = require("fake-indexeddb");
const H = require("./harness");
const L = require("../hub/local-db.js");
const I = require("../hub/import.js");
const PWA_SRC = fs.readFileSync(path.join(__dirname, "..", "hub", "pwa.js"), "utf8");
const MERGE_SRC = fs.readFileSync(path.join(__dirname, "..", "hub", "merge.js"), "utf8");
const fail = [], errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const delay = H.delay;
const RECT = { left: 100, top: 100, right: 400, bottom: 500, width: 300, height: 400 };

const idb = new IDBFactory();
const t = H.startHub({
  fix: H.loadFixtures(),
  beforeParse(w) {
    w.claude = L.createLocalClaude({ indexedDB: idb });
    w.HubImport = I;
    w.eval(PWA_SRC); w.eval(MERGE_SRC);
    const orig = w.Element.prototype.getBoundingClientRect;
    w.Element.prototype.getBoundingClientRect = function () { return this.tagName === "DIALOG" ? RECT : orig.call(this); };
  },
});
t.w.addEventListener("error", (e) => errs.push(e.message));
const isOpen = (id) => t.$(id).hasAttribute("open") || t.$(id).open === true;
function press(downEl, dx, dy, upEl, ux, uy) {
  const ev = (type, el, x, y) => el.dispatchEvent(new t.w.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y }));
  ev("pointerdown", downEl, dx, dy); ev("pointerup", upEl, ux, uy); ev("click", upEl, ux, uy);
}

(async () => {
  await delay(600);
  const cases = [["openSettings", "settings", "sNew"], ["openImport", "importDlg", "imPaste"], ["openApp", "appDlg", "apReload"]];
  ok(!t.$("openImport").hidden && !t.$("openApp").hidden, "端末保存の「教材」「保存」ボタンが出ていない");
  for (const [btn, id, innerId] of cases) {
    const d = t.$(id), inner = t.$(innerId);
    const open = async () => { if (!isOpen(id)) { t.$(btn).click(); await delay(80); } ok(isOpen(id), `${id}: 開かない`); };
    await open();
    // 2. 枠の中の余白（ダイアログ自身に届くが、枠の中）
    press(d, 250, 300, d, 250, 300); await delay(30);
    ok(isOpen(id), `${id}: 枠の中を押したら閉じた`);
    // 4. 中の部品
    if (innerId !== "apReload") { press(inner, 250, 300, inner, 250, 300); await delay(30); ok(isOpen(id), `${id}: 中の部品を押したら閉じた`); }
    // 3. 中で押し始めて外で離す（click は共通の祖先＝ダイアログに届く）
    press(inner, 250, 300, d, 20, 20); await delay(30);
    ok(isOpen(id), `${id}: 中で押し始めて外で離したら閉じた`);
    // 外で押し始めて中で離す
    press(d, 20, 20, d, 250, 300); await delay(30);
    ok(isOpen(id), `${id}: 外で押し始めて中で離したら閉じた`);
    // 1. 外で押して外で離す（上下左右）
    for (const [x, y] of [[20, 20], [450, 300], [250, 40], [250, 700]]) {
      await open();
      press(d, x, y, d, x, y); await delay(30);
      ok(!isOpen(id), `${id}: 外 (${x},${y}) を押しても閉じない`);
    }
  }

  // 設定は外を押して閉じると保存しない
  t.$("openSettings").click(); await delay(80);
  const before = t.$("sNew").value;
  t.$("sNew").value = "77";
  press(t.$("settings"), 20, 20, t.$("settings"), 20, 20); await delay(600);
  ok(!isOpen("settings"), "設定: 外を押しても閉じない");
  t.$("openSettings").click(); await delay(80);
  ok(t.$("sNew").value === before, `設定: 外を押して閉じたのに保存された（${before} → ${t.$("sNew").value}）`);

  const db = await t.w.claude.use("db"); if (db) db.close(); t.w.close();
  console.log(JSON.stringify({ test: "t23_dialog_outside.js", ok: !fail.length && !errs.length, errors: errs, fail }, null, 1));
  process.exit(fail.length || errs.length ? 1 : 0);
})();
