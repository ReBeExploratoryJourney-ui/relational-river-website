// Prints the inlets' titles as JSON, read from source/Inlet.dc.html, for tools/inlet_cards.py.
//   node tools/inlets_dump.js > /tmp/inlets.json && python3 tools/inlet_cards.py /tmp/inlets.json
const fs = require('fs'), path = require('path');
const s = fs.readFileSync(path.join(__dirname, '..', 'source', 'Inlet.dc.html'), 'utf8');
const code = s.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1];
global.localStorage = { getItem: () => null }; global.window = {}; global.location = { pathname: '/', search: '' };
const C = new Function('DCLogic', code + '; return Component;')(class { constructor() {} });
const I = new C({}).inlets(), out = {};
for (const k in I) out[k] = { kicker: I[k].kicker, title: I[k].title, sub: I[k].sub, bg: I[k].bg };
process.stdout.write(JSON.stringify(out, null, 1));
