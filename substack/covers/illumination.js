// The weekly River Illumination picture for the Springs note.
// It reads this week's vessel from data/lighthouse.json, photographs the built vessel page
// (site/vessel/) on a computer and a phone, and sets them in a scene with the vessel's name.
//
//   python3 tools/lighthouse.py && python3 build.py
//   node substack/covers/illumination.js YYYY-MM-DD
//
// Writes substack/covers/YYYY-MM-DD-illumination.html and .png (1456 x 816 at 2x), plus the two
// screenshots it uses (-illumination-desktop.jpg, -illumination-phone.jpg). Look at the result.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const SITE = path.join(ROOT, 'site');
const date = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) { console.error('Usage: node illumination.js YYYY-MM-DD'); process.exit(1); }
const { vessel: V } = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'lighthouse.json'), 'utf8'));
const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const long = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
function serve() {
  return new Promise(res => {
    const s = http.createServer((req, out) => {
      let p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      let f = path.join(SITE, p);
      if (!f.startsWith(SITE)) { out.writeHead(403); return out.end(); }
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
      if (!fs.existsSync(f)) { out.writeHead(404); return out.end(); }
      out.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(out);
    }).listen(0, () => res(s));
  });
}

(async () => {
  const server = await serve();
  const base = 'http://localhost:' + server.address().port;
  const b = await chromium.launch();
  const hideFloats = async p => p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if (cs.position === 'fixed' || cs.position === 'sticky') el.style.display = 'none'; } });
  const out = n => path.join(__dirname, `${date}-illumination${n}`);

  // A computer: the top of the vessel page (name, lead, lighthouse and ship).
  const d = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  await d.goto(base + '/vessel/', { waitUntil: 'networkidle' }); await d.waitForTimeout(1200); await hideFloats(d);
  await d.screenshot({ path: out('-desktop.jpg'), type: 'jpeg', quality: 86 });

  // A phone: scrolled so the ship sits in view, with the first highlight below.
  const m = await b.newPage({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 3 });
  await m.goto(base + '/vessel/', { waitUntil: 'networkidle' }); await m.waitForTimeout(1200); await hideFloats(m);
  await m.evaluate(() => { const s = [...document.querySelectorAll('main svg, svg')].find(x => x.getBoundingClientRect().width > 150); if (s) window.scrollTo(0, s.getBoundingClientRect().top + scrollY - 170); });
  await m.waitForTimeout(400);
  await m.screenshot({ path: out('-phone.jpg'), type: 'jpeg', quality: 86 });

  const name = V.name, line = V.cardLine || V.host || '';
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>River Illumination · Issue ${V.issue}</title>
<style>
@font-face{font-family:'Averia Serif Libre';font-weight:700;src:url(../../fonts/averia-serif-libre-latin-700-normal.woff2) format('woff2')}
@font-face{font-family:'Averia Serif Libre';font-style:italic;font-weight:400;src:url(../../fonts/averia-serif-libre-latin-400-italic.woff2) format('woff2')}
@font-face{font-family:'Jost';font-weight:400;src:url(../../fonts/jost-latin-400-normal.woff2) format('woff2')}
@font-face{font-family:'Jost';font-weight:600;src:url(../../fonts/jost-latin-600-normal.woff2) format('woff2')}
html,body{margin:0;background:#141238}
#cover{position:relative;width:1456px;height:816px;overflow:hidden;background:linear-gradient(160deg,#1B1A45 0%,#1F2E5A 60%,#23455E 100%);font-family:Jost,sans-serif;color:#F5EEE1}
.beam{position:absolute;left:60px;top:220px;width:1160px;height:300px;background:linear-gradient(90deg,rgba(246,215,140,.38),rgba(246,215,140,.06) 90%);clip-path:polygon(0 66%,100% 0,100% 62%,0 71%);filter:blur(3px)}
.lh{position:absolute;left:38px;top:404px}
.stars i{position:absolute;width:2px;height:2px;border-radius:50%;background:#F5EEE1}
.head{position:absolute;left:150px;top:62px;width:520px}
.k{font:600 15px Jost;letter-spacing:.22em;text-transform:uppercase;color:#E9C46A}
.t{font:700 50px/1.06 'Averia Serif Libre',serif;margin:12px 0 14px}
.s{font:italic 400 21px/1.4 'Averia Serif Libre',serif;opacity:.92}
.cta{position:absolute;left:150px;top:600px;width:440px;font:italic 400 19px 'Averia Serif Libre';opacity:.95}
.cta b{display:block;font:600 15px Jost;letter-spacing:.2em;text-transform:uppercase;color:#E9C46A;margin-top:6px;font-style:normal}
.laptop{position:absolute;left:690px;top:92px;width:700px}
.screen{border-radius:14px 14px 4px 4px;background:#0B0B1C;padding:14px 14px 18px;box-shadow:0 24px 60px rgba(0,0,0,.5)}
.bar{display:flex;align-items:center;gap:7px;background:#ECE6DA;border-radius:8px 8px 0 0;padding:8px 12px}
.bar i{width:10px;height:10px;border-radius:50%;background:#C9B8A6}
.bar span{margin-left:10px;flex:1;background:#fff;border-radius:6px;padding:3px 10px;font:400 13px Jost;color:#5B4E5E}
.screen img{display:block;width:100%;border-radius:0 0 4px 4px}
.base{height:16px;margin:0 -34px;background:linear-gradient(#CFC6B8,#8F877C);border-radius:0 0 18px 18px;box-shadow:0 14px 30px rgba(0,0,0,.45)}
.phone{position:absolute;left:640px;top:392px;width:182px;border-radius:30px;background:#0B0B1C;padding:10px;box-shadow:0 24px 50px rgba(0,0,0,.55);transform:rotate(-3deg)}
.phone img{display:block;width:100%;border-radius:22px}
.badge{position:absolute;left:150px;bottom:40px;display:flex;align-items:center;gap:12px}
.badge img{width:54px;height:54px}
.badge span{font:italic 15px 'Averia Serif Libre';opacity:.9}
</style></head><body><div id="cover">
<div class="stars">${Array.from({ length: 70 }, (_, i) => { const x = (i * 197) % 1456, y = (i * 89) % 300; return `<i style="left:${x}px;top:${y}px;opacity:${(0.25 + ((i * 37) % 60) / 100).toFixed(2)}"></i>`; }).join('')}</div>
<div class="beam"></div>
<svg class="lh" width="64" height="200" viewBox="0 0 64 200"><path d="M22 34 L42 34 L50 196 L14 196 Z" fill="#F5EEE1"/><path d="M19 80 L45 80 L46 104 L18 104 Z M16 140 L48 140 L49 164 L15 164 Z" fill="#C8553D"/><rect x="18" y="14" width="28" height="22" rx="3" fill="#F6D78C"/><path d="M14 14 L32 0 L50 14 Z" fill="#C8553D"/><ellipse cx="32" cy="198" rx="34" ry="5" fill="#0E1024" opacity=".6"/></svg>
<div class="head">
  <div class="k">This week’s River Illumination · Issue #${V.issue}</div>
  <div class="t">${esc(name)}</div>
  <div class="s">${esc(line)}</div>
</div>
<div class="cta">Come aboard this week’s illuminated vessel<b>relationalriver.org/vessel</b></div>
<div class="laptop"><div class="screen"><div class="bar"><i></i><i></i><i></i><span>relationalriver.org/vessel</span></div><img src="${date}-illumination-desktop.jpg" alt=""></div><div class="base"></div></div>
<div class="phone"><img src="${date}-illumination-phone.jpg" alt=""></div>
<div class="badge"><img src="../../assets/e8c0fc7b44ab44f6fd08f8a17c9a0149.png" alt="Institute of Relational Being badge"><span>from the Institute of Relational Being · ${long(date)}</span></div>
</div></body></html>`;
  fs.writeFileSync(out('.html'), html);
  const p = await b.newPage({ viewport: { width: 1456, height: 816 }, deviceScaleFactor: 2 });
  await p.goto('file://' + out('.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.locator('#cover').screenshot({ path: out('.png') });
  await b.close(); server.close();
  console.log('wrote', path.relative(ROOT, out('.png')));
})();
