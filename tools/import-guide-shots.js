/* 「教材の作り方と取り込み方」（prompts/README.md）の画面写真を撮る。見本の教材（自作の英文）だけを使う。
   使い方:
     cd hub && python3 -m http.server 8765 &        # アプリをローカルで開く
     node tools/import-guide-shots.js /tmp/guide     # Playwright（Chromium）で撮る
   スマホの大きさ（390×780、2倍、ライト）。押す所を赤い枠で囲む。
   docs/images/ に置くものは、色数を減らして軽くしてから入れた（PIL の quantize(128)）。 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const os = require('os');

const URL = process.env.HUB_URL || 'http://localhost:8765/index.html';
const SAMPLES = path.join(__dirname, '..', 'hub', 'samples');

(async () => {
  const out = process.argv[2];
  // AI から届くファイルの名前（<章ID>.txt と <資料ID>-overview.json）にそろえた写し。わざと崩したものも作る
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-'));
  const unit = path.join(tmp, 'demo-1.txt'), ov = path.join(tmp, 'demo-overview.json'), bad = path.join(tmp, 'demo-1-bad.txt');
  fs.copyFileSync(path.join(SAMPLES, 'demo-unit.txt'), unit);
  fs.copyFileSync(path.join(SAMPLES, 'demo-overview.json'), ov);
  fs.writeFileSync(bad, fs.readFileSync(unit, 'utf8').split('\n').filter(l => !l.startsWith('label:')).join('\n'));

  const b = await chromium.launch();
  const page = async () => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, colorScheme: 'light', locale: 'ja-JP' });
    const p = await ctx.newPage();
    p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto(URL); await p.waitForTimeout(1500);
    await p.addStyleTag({ content: '#toast{display:none!important} .guide-mark{outline:3px solid #e5484d!important;outline-offset:3px;border-radius:8px}' });
    return { ctx, p };
  };
  const mark = (p, sel) => p.evaluate(s => { document.querySelectorAll('.guide-mark').forEach(e => e.classList.remove('guide-mark')); const e = document.querySelector(s); if (e) e.classList.add('guide-mark'); }, sel);
  const shot = (p, name, h) => p.screenshot({ path: `${out}/${name}.png`, clip: { x: 0, y: 0, width: 390, height: h || 780 } });

  // 1〜4: 正しいファイルを取り込む
  {
    const { ctx, p } = await page();
    await mark(p, '#openImport');
    await shot(p, 'guide-open', 330);
    await p.click('#openImport'); await p.waitForTimeout(300);
    await p.evaluate(() => { document.getElementById('imGenBox').open = true; });
    await p.waitForTimeout(300);
    await mark(p, '#imGenPrompt');
    await p.evaluate(() => document.getElementById('imGenPrompt').scrollIntoView({ block: 'center' }));
    await p.waitForTimeout(300);
    await shot(p, 'guide-settings');
    await p.evaluate(() => { document.getElementById('imGenBox').open = false; document.querySelector('#importDlg').scrollTo?.(0, 0); document.querySelectorAll('#importDlg *').forEach(e => { if (e.scrollTop) e.scrollTop = 0; }); });
    await mark(p, 'label[for="imFile"]');
    await shot(p, 'guide-pick', 420);
    await p.setInputFiles('#imFile', [unit, ov]); await p.waitForTimeout(1000);
    await mark(p, '#imGo');
    await p.evaluate(() => document.getElementById('imGo').scrollIntoView({ block: 'center' }));
    await p.waitForTimeout(300);
    await shot(p, 'guide-check');
    await p.click('#imGo'); await p.waitForTimeout(1000);
    await mark(p, '[data-im-read]');
    await p.evaluate(() => document.querySelector('[data-im-read]').scrollIntoView({ block: 'center' }));
    await p.waitForTimeout(300);
    await shot(p, 'guide-done');
    await ctx.close();
  }
  // 5: 直す所があるとき
  {
    const { ctx, p } = await page();
    await p.click('#openImport'); await p.waitForTimeout(300);
    await p.setInputFiles('#imFile', [bad, ov]); await p.waitForTimeout(1000);
    await mark(p, '#imCopy');
    await p.evaluate(() => document.getElementById('imCopy').scrollIntoView({ block: 'center' }));
    await p.waitForTimeout(300);
    await shot(p, 'guide-fix');
    await ctx.close();
  }
  await b.close();
})();
