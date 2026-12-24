/* Share picture (og-card.png) and touch icon, taken from the finished home page so they always match it.
   Needs Playwright and a local server of the site:
   node _build/tools/make_cards.cjs <playwright folder> http://127.0.0.1:4178/ */
const [, , pw, url] = process.argv;
const { chromium } = require(pw);
const fs = require('fs'), path = require('path');
const img = path.join(__dirname, '..', '..', 'assets', 'img');
(async () => {
  const b = await chromium.launch();
  let p = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  await p.goto(url);
  await p.addStyleTag({ content: '.site-header,.progress,.o-act,.o-proof{display:none!important}.o-grid{min-height:630px!important;padding-top:0!important}.o-open{--pw:500px!important}.o-pic{margin-top:0!important}.o-hero h1{font-size:112px!important}.o-hero h1 span{font-size:33px!important}.o-avail{font-size:21px!important}' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(img, 'og-card.png') });
  p = await b.newPage({ viewport: { width: 180, height: 180 } });
  await p.setContent('<style>body{margin:0;background:#17181a}svg{width:180px;height:180px;display:block}rect{display:none}</style>' + fs.readFileSync(path.join(img, 'favicon.svg'), 'utf8'));
  await p.screenshot({ path: path.join(img, 'apple-touch-icon.png') });
  await b.close();
})();
