/* README の先頭に置く短い動画（GIF）を作る（見本の教材で。自作の英文なので公開してよい）
   使い方:
     cd hub && python3 -m http.server 8765 &         # アプリをローカルで開く
     node tools/demo-gif.js /tmp/demo                  # Playwright（Chromium）で録画 → /tmp/demo/demo.webm
     ffmpeg で GIF にする（下の最後のコメントのコマンド）
   流れ: 初めて開く → 「情報」の見本を1回押す → 読む画面で訳・構文解説・単語を開く → 復習カード。
   押した所が分かるように、指の丸を表示する。 */
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 1, colorScheme: 'light', locale: 'ja-JP',
    recordVideo: { dir: out, size: { width: 390, height: 760 } } });
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(process.env.HUB_URL || 'http://localhost:8765/index.html'); await p.waitForTimeout(1200);
  await p.addStyleTag({ content: '#toast,#appNote{display:none!important} .tapdot{position:fixed;z-index:99999;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(80,90,200,.35);border:2px solid rgba(80,90,200,.8);pointer-events:none;transition:opacity .5s}' });
  const tap = async (loc, wait = 900) => {
    await loc.scrollIntoViewIfNeeded();
    const r = await loc.boundingBox();
    await p.evaluate(([x, y]) => { const d = document.createElement('div'); d.className = 'tapdot'; d.style.left = x + 'px'; d.style.top = y + 'px';
      document.body.appendChild(d); setTimeout(() => { d.style.opacity = '0'; }, 350); setTimeout(() => d.remove(), 900); }, [r.x + r.width / 2, r.y + r.height / 2]);
    await p.waitForTimeout(350); await loc.click(); await p.waitForTimeout(wait);
  };
  await p.waitForTimeout(1200);                                         // 初めて開いた今日の画面
  await p.evaluate(() => { const r = document.querySelector('#sourceList').getBoundingClientRect(); window.scrollTo({ top: window.scrollY + r.top - 120, behavior: 'smooth' }); });
  await p.waitForTimeout(1600);                                         // 空の教材の所（見本のボタン）                                         // 空の今日の画面（見本のボタン）
  await tap(p.locator('#sourceList [data-im-sample="ml"]'), 1600);     // 1回で見本が入り、読む画面へ
  const a = p.locator('article.para').first();
  await p.evaluate(() => { const r = document.querySelector('article.para').getBoundingClientRect(); window.scrollBy(0, r.top - 70); });
  await p.waitForTimeout(900);
  await tap(a.locator('t').nth(0), 1500);                               // 語をタップすると意味
  await tap(a.locator('.ja-btn'), 1500);                                // 訳
  await tap(a.locator('.note-btn'), 1800);                              // 構文解説
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
  await tap(p.locator('#tab-review'), 900);
  const sr = p.locator('#view-review button.primary'); if (await sr.count()) await tap(sr.first(), 1100);
  const rv = p.locator('#revealBtn'); if (await rv.count()) await tap(rv, 2200);
  await ctx.close(); await b.close();
})();
/* GIF にする（幅 300px、毎秒 12 コマ、色を 128 色に減らして軽く）:
   ffmpeg -y -i demo.webm -vf "fps=12,scale=300:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" docs/images/demo.gif */
