// iPhone・iPad の Safari で困ることが無いかのテスト（1.3.1）。ファイルの中身だけを見る。
//   1. 入力欄の文字: iPhone の Safari は 16px より小さい入力欄を押すと画面を拡大し、そのまま戻らない。
//      @supports (-webkit-touch-callout: none)（iPhone・iPad の Safari だけ）の中で input / select / textarea を 16px 以上にしているか
//   2. ホーム画面に追加: apple-touch-icon（180×180、透明なし）、アプリの名前、viewport-fit=cover と安全な余白
"use strict";
const fs = require("fs"), path = require("path");
const HUB = process.env.HUB || path.join(__dirname, "..", "hub", "index.html");
const html = fs.readFileSync(HUB, "utf8");
const fail = [];
const ok = (c, m) => { if (!c) fail.push(m); };

/* ---------- 1. 入力欄の文字 ---------- */
const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
const at = css.indexOf("@supports (-webkit-touch-callout: none)");
ok(at >= 0, "iPhone の Safari だけに当てる @supports (-webkit-touch-callout: none) が無い");
if (at >= 0) {
  let i = css.indexOf("{", at) + 1, depth = 1; const s = i;
  while (depth && i < css.length) { if (css[i] === "{") depth++; else if (css[i] === "}") depth--; i++; }
  const body = css.slice(s, i - 1);
  const rule = /([^{}]+)\{([^}]*)\}/.exec(body);
  ok(rule, "@supports の中に決まりが無い");
  if (rule) {
    const sels = rule[1].split(",").map(x => x.trim());
    ["input", "select", "textarea"].forEach(t => ok(sels.some(x => x === t || x.startsWith(t + ":") || x.startsWith(t + "[")), `${t} の文字の大きさを決めていない`));
    ok(!sels.some(x => /^input/.test(x) && /not\(\[type=text\]\)|not\(\[type=search\]\)|not\(\[type=number\]\)/.test(x)), "文字を打つ入力欄を外している");
    const fs16 = /font-size:\s*(\d+(?:\.\d+)?)px\s*!important/.exec(rule[2]);
    ok(fs16 && +fs16[1] >= 16, "入力欄の文字が 16px 以上（!important）になっていない");
  }
}
// Android やパソコンには当てない（@supports の外で 16px にしていない）
ok(!/^\s*(input|select|textarea)[^{]*\{[^}]*font-size:\s*16px\s*!important/m.test(css.slice(0, at >= 0 ? at : css.length)), "16px の決まりが iPhone の外にも当たっている");

/* ---------- 2. ホーム画面に追加 ---------- */
const icon = (/<link rel="apple-touch-icon" href="([^"]+)"/.exec(html) || [])[1];
ok(icon, "apple-touch-icon が無い");
if (icon) {
  const b = fs.readFileSync(path.join(path.dirname(HUB), icon));
  ok(b.readUInt32BE(16) === 180 && b.readUInt32BE(20) === 180, "apple-touch-icon が 180×180 でない");
  ok(b[25] === 2, "apple-touch-icon に透明がある（iPhone では黒くなる）");
}
ok(/<meta name="apple-mobile-web-app-title" content="[^"]+">/.test(html), "ホーム画面の名前（apple-mobile-web-app-title）が無い");
ok(/name=viewport content="[^"]*viewport-fit=cover/.test(html), "viewport-fit=cover が無い");
ok(/padding-top:env\(safe-area-inset-top/.test(html) && /padding-bottom:env\(safe-area-inset-bottom/.test(html), "画面の上下の安全な余白（safe-area-inset）が無い");
ok(!/user-scalable=no|maximum-scale=1/.test(html), "拡大を止めている（目の不自由な人が拡大できない）");

if (fail.length) { console.log("FAIL\n- " + fail.join("\n- ")); process.exit(1); }
console.log("OK t22 iPhone");
