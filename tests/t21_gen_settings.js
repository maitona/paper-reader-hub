// 教材づくりの設定（1.3.0）。「教材」→「教材づくりの設定」で、下線を付ける単語の難しさ（TOEIC の点）と
// 1ブロックあたりの語数を選び、
//   A. 「プロンプトをコピー」: 教材づくりプロンプトの全文の「単語の設定」の2行に値を入れてコピー
//   B. 「章を頼む文をコピー」: その章だけの設定を書いた頼む文をコピー
// を確かめる。設定は meta.genToeic / genMin / genMax に保存し、開き直しても残る。
// hub/paper-reader-prompt.md は prompts/paper-reader-prompt.md の写し（同じであること）。
"use strict";
const fs = require("fs"), path = require("path");
const { IDBFactory } = require("fake-indexeddb");
const H = require("./harness");
const L = require("../hub/local-db.js");
const I = require("../hub/import.js");
const ROOT = path.join(__dirname, "..");
const fail = [], errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const delay = H.delay;

const SRC = fs.readFileSync(path.join(ROOT, "prompts", "paper-reader-prompt.md"), "utf8");
const COPY = path.join(ROOT, "hub", "paper-reader-prompt.md");
ok(fs.existsSync(COPY) && fs.readFileSync(COPY, "utf8") === SRC, "hub/paper-reader-prompt.md が prompts/paper-reader-prompt.md と違う（cp prompts/paper-reader-prompt.md hub/ で写す）");
ok(/- 入れる一般語の難しさ: \*\*TOEIC 700点を超える語\*\*/.test(SRC) && /- 1ブロックあたりの語数: \*\*5〜12語\*\*/.test(SRC), "プロンプトの「単語の設定」の2行が見つからない（アプリが値を入れられない）");

const idb = new IDBFactory();
let copied = null;
function start() {
  const t = H.startHub({
    fix: H.loadFixtures(),
    beforeParse(w) {
      w.claude = L.createLocalClaude({ indexedDB: idb });
      w.HubImport = I;
      Object.defineProperty(w.navigator, "clipboard", { value: { writeText: async (s) => { copied = s; } }, configurable: true });
      w.fetch = async (url) => {
        const p = new URL(url, w.location.href).pathname.replace(/^\//, "");
        const f = path.join(ROOT, "hub", p);
        return fs.existsSync(f) && fs.statSync(f).isFile() ? { ok: true, status: 200, text: async () => fs.readFileSync(f, "utf8") } : { ok: false, status: 404, text: async () => "" };
      };
    },
  });
  t.w.addEventListener("error", (e) => errs.push(e.message));
  t.stop = async () => { const db = await t.w.claude.use("db"); if (db) db.close(); t.w.close(); };
  return t;
}
async function openGen(t) {
  t.$("openImport").click(); await delay(100);
  const box = t.$("imGenBox"); box.open = true; box.dispatchEvent(new t.w.Event("toggle")); await delay(50);
}
function setVal(t, id, v) { t.$(id).value = String(v); t.$(id).dispatchEvent(new t.w.Event("change", { bubbles: true })); }
const toastText = (t) => (t.w.document.querySelector(".toast") || {}).textContent || "";

(async () => {
  let t = start();
  await delay(500);
  await openGen(t);
  ok(t.$("imGenToeic").value === "700" && t.$("imGenMin").value === "5" && t.$("imGenMax").value === "12", "最初の値が 700・5〜12 でない");

  // --- A. 最初の値のままコピー → プロンプトと同じ ---
  copied = null; t.$("imGenPrompt").click(); await delay(100);
  ok(copied === SRC, "最初の値のプロンプトが元の全文と違う");

  // --- 値を変える → 全文の2行だけが変わる ---
  setVal(t, "imGenToeic", 800); setVal(t, "imGenMin", 3); setVal(t, "imGenMax", 6);
  copied = null; t.$("imGenPrompt").click(); await delay(100);
  const want = SRC.replace("**TOEIC 700点を超える語**", "**TOEIC 800点を超える語**").replace("**5〜12語**", "**3〜6語**");
  ok(copied === want && want !== SRC, "変えた値がプロンプトに入らない: " + String(copied).slice(0, 80));

  // --- B. 頼む文 ---
  t.$("imGenUnit").value = "II-A";
  copied = null; t.$("imGenAsk").click(); await delay(100);
  ok(copied === "II-A をお願いします。\nこの章の単語の設定: 一般語はTOEIC 800点を超える語、1ブロックあたり3〜6語。", "頼む文: " + copied);
  t.$("imGenUnit").value = "";
  copied = null; t.$("imGenAsk").click(); await delay(100);
  ok(copied === "この章の単語の設定: 一般語はTOEIC 800点を超える語、1ブロックあたり3〜6語。", "章が空のときの頼む文: " + copied);

  // --- おかしい語数はコピーしない ---
  t.$("imGenMin").value = "9"; t.$("imGenMax").value = "4";
  copied = null; t.$("imGenPrompt").click(); await delay(100);
  ok(copied === null && /少ない方/.test(toastText(t)), "少ない方 > 多い方 でもコピーした: " + toastText(t));
  t.$("imGenMin").value = "0";
  copied = null; t.$("imGenAsk").click(); await delay(100);
  ok(copied === null, "0 語でもコピーした");
  setVal(t, "imGenMin", 3); setVal(t, "imGenMax", 6);

  // --- 保存され、開き直しても残る ---
  await delay(900);
  const db = await L.createDb({ indexedDB: idb });
  const m = (await db.collection("data/users/me").doc("meta").get()).data() || {};
  db.close();
  ok(m.genToeic === 800 && m.genMin === 3 && m.genMax === 6, "設定が保存されていない: " + JSON.stringify([m.genToeic, m.genMin, m.genMax]));
  await t.stop();
  t = start(); await delay(500);
  await openGen(t);
  ok(t.$("imGenToeic").value === "800" && t.$("imGenMin").value === "3" && t.$("imGenMax").value === "6", "開き直すと設定が戻る");
  await t.stop();

  console.log(JSON.stringify({ test: "t21_gen_settings.js", ok: !fail.length && !errs.length, errors: errs, fail }, null, 1));
  process.exit(fail.length || errs.length ? 1 : 0);
})();
