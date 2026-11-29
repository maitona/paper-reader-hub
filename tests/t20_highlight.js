// 用語ハイライトの選び方（1.2.0）
// 読む画面の「用語」ボタンで すべて → 覚えた語を除く → なし を切り替える（この端末の localStorage hub-rd-terms）。
// 覚えた語 = 「知っている」にした語と、定着（間隔3週以上）した語。
// 意味の枠の「この語は光らせない」で1語ずつ外せて（meta.hlHide に保存）、単語帳から戻せる。
const H = require("./harness");
const fix = H.loadFixtures();
const DAY = 86400000;

const [UID] = H.sortedUnits(fix)[0];
const keysIn = (html) => [...String(html).matchAll(/<t(?: data-k="([^"]+)")?>([^<]+)<\/t>/g)].map((m) => H.vocKey(m[1] || m[2]));
const ks = [...new Set(fix.texts.get(UID).blocks.flatMap((b) => keysIn(b.en)))];
if (ks.length < 4) { console.log("印の付いた語が4つ以上ある章がありません"); process.exit(1); }
const [KNOWN, MATURE, YOUNG, HIDE] = ks;
const now = Date.now();
const cards = {
  [H.encKey(KNOWN)]: { s: 3, ivl: 0, ease: 2.5, reps: 1, lapses: 0, due: 0, last: now - DAY },
  [H.encKey(MATURE)]: { s: 2, ivl: 30, ease: 2.5, reps: 5, lapses: 0, due: now + 20 * DAY, last: now - 10 * DAY },
  [H.encKey(YOUNG)]: { s: 2, ivl: 3, ease: 2.5, reps: 2, lapses: 0, due: now + 2 * DAY, last: now - DAY },
};
const user = new Map([["srs-0", { cards }]]);
const t = H.startHub({ fix, user });
const { $, w, ok, click, delay } = t;
const termBtn = () => $("rdBar").querySelector('[data-target="term"]');
const tOf = (k) => [...$("rdBody").querySelectorAll(".para-en t")].find((el) => H.vocKey(el.getAttribute("data-k") || el.textContent) === k);
const off = (k) => tOf(k).classList.contains("hl-off");
const savedMeta = () => t.userStore.get("meta") || {};

(async () => {
  await delay(400);
  click($("sourceList").querySelector(`[data-read="${UID}"]`)); await delay(200);
  ok(tOf(KNOWN) && tOf(MATURE) && tOf(YOUNG) && tOf(HIDE), "印の付いた語が見つからない");

  // --- すべて ---
  ok(termBtn().textContent === "用語: すべて" && termBtn().classList.contains("active"), "最初のボタン: " + termBtn().textContent);
  ok(![KNOWN, MATURE, YOUNG, HIDE].some(off), "すべてのときに光らない語がある");

  // --- 覚えた語を除く ---
  click(termBtn());
  ok(termBtn().textContent === "用語: 覚えた語を除く" && w.localStorage.getItem("hub-rd-terms") === "fresh", "2回目: " + termBtn().textContent);
  ok(off(KNOWN) && off(MATURE), "知っている語・定着した語が光ったまま");
  ok(!off(YOUNG) && !off(HIDE), "学習中・未学習の語まで消えた");
  click(tOf(KNOWN));
  ok(!$("rdTip").classList.contains("show"), "光らせない語でも意味が出る");
  click(tOf(YOUNG));
  ok($("rdTip").classList.contains("show"), "学習中の語の意味が出ない");
  click($("rdHead"));

  // --- なし → すべて ---
  click(termBtn());
  ok(termBtn().textContent === "用語: なし" && !termBtn().classList.contains("active") && $("rdBody").classList.contains("terms-off"), "3回目: " + termBtn().textContent);
  click(tOf(YOUNG));
  ok(!$("rdTip").classList.contains("show"), "なしでも意味が出る");
  click(termBtn());
  ok(termBtn().textContent === "用語: すべて" && !$("rdBody").classList.contains("terms-off") && !off(KNOWN), "4回目で すべて に戻らない");

  // --- なぞっただけでは「光らせない」を出さない ---
  tOf(HIDE).dispatchEvent(new w.MouseEvent("mouseover", { bubbles: true }));
  ok($("rdTip").classList.contains("show") && !$("rdTipHide"), "なぞっただけで「光らせない」が出る");
  click($("rdHead"));

  // --- 1語ずつ外す ---
  click(tOf(HIDE));
  ok($("rdTip").classList.contains("show") && $("rdTipHide") && $("rdTip").classList.contains("act"), "押したときに「この語は光らせない」が無い");
  click($("rdTipHide"));
  ok(off(HIDE) && !$("rdTip").classList.contains("show"), "「この語は光らせない」が効かない");
  ok(!off(YOUNG), "ほかの語まで消えた");
  await delay(900);
  ok(JSON.stringify(savedMeta().hlHide) === JSON.stringify([HIDE]), "保存されていない: " + JSON.stringify(savedMeta().hlHide));
  ok(t.userStore.get("srs-0").cards[H.encKey(YOUNG)].s === 2, "復習の記録が変わった");

  // --- 単語帳から戻す ---
  $("tab-words").click(); await delay(150);
  $("wSearch").value = HIDE; $("wSearch").dispatchEvent(new w.Event("input")); await delay(300);
  const row = () => [...$("wList").querySelectorAll(".wrow")].find((r) => r.dataset.k === HIDE);
  click(row().querySelector(".wrow-main"));
  const back = row().querySelector('[data-wact="hlshow"]');
  ok(back && back.textContent === "読む画面でまた光らせる", "単語帳に戻すボタンが無い");
  click(back);
  ok(row().querySelector('[data-wact="hlhide"]'), "戻した後のボタン");
  await delay(900);
  ok(JSON.stringify(savedMeta().hlHide) === "[]", "戻したのが保存されない: " + JSON.stringify(savedMeta().hlHide));
  $("tab-read").click(); await delay(200);
  ok(!off(HIDE), "単語帳で戻したのに光らない");

  t.finish({ unit: UID, known: KNOWN, mature: MATURE, hidden: HIDE });
})();
