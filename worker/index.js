// The Relational River's small worker.
// Serves the static site, and keeps offerings poured into the Well.
//
// Offerings live in a Cloudflare D1 database bound as WELL_DB. Until that
// binding exists, the Well answers "not connected" and the page says so.
// Stewards can read offerings with the STEWARD_KEY secret (set in the
// Cloudflare dashboard, never in this repository).
//
// Care: no IP addresses, device identifiers or tracking are stored. Each
// offering can be read and withdrawn with its own private link, and a
// withdrawal deletes it completely.

import { EmailMessage } from 'cloudflare:email';

const W = ['wonder', 'wit', 'wisdom', 'wealth'];
const TIME = ['hours', 'month', 'week', 'season', 'project'];
const REACH = ['local', 'online', 'anywhere'];
const EX = ['gift', 'time', 'swap', 'paid', 'funded'];
const VIS = ['river', 'members', 'anyone'];

const SCHEMA = `CREATE TABLE IF NOT EXISTS offerings (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL,
  created TEXT NOT NULL,
  w TEXT NOT NULL, skills TEXT, exp TEXT, pass TEXT, need TEXT, place TEXT,
  time TEXT, reach TEXT, ex TEXT, vis TEXT NOT NULL, contact TEXT
)`;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

function clean(v, max) {
  return typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : '';
}

function pickList(v, allowed) {
  return Array.isArray(v) ? allowed.filter((a) => v.includes(a)) : [];
}

function pickOne(v, allowed, fallback) {
  return allowed.includes(v) ? v : fallback;
}

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function randomHex(bytes) {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function sameText(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function shape(row) {
  return {
    id: row.id, created: row.created, w: JSON.parse(row.w), skills: row.skills, exp: row.exp,
    pass: row.pass, need: row.need, where: row.place, time: row.time, reach: row.reach,
    ex: JSON.parse(row.ex || '[]'), vis: row.vis, contact: row.contact,
  };
}

async function ready(env) {
  await env.WELL_DB.prepare(SCHEMA).run();
}

async function pour(request, env) {
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: 'bad_request' }, 400); }
  if (!b || typeof b !== 'object') return json({ error: 'bad_request' }, 400);
  if (b.website) return json({ ok: true }); // a field people never see: quietly ignore robots
  if (b.consent !== true) return json({ error: 'consent_needed' }, 400);
  const o = {
    w: pickList(b.w, W), skills: clean(b.skills, 400), exp: clean(b.exp, 600), pass: clean(b.pass, 1200),
    need: clean(b.need, 600), where: clean(b.where, 120), time: pickOne(b.time, TIME, 'month'),
    reach: pickOne(b.reach, REACH, 'local'), ex: pickList(b.ex, EX), vis: pickOne(b.vis, VIS, 'river'),
    contact: clean(b.contact, 200),
  };
  if (!o.w.length || !(o.skills || o.exp || o.pass)) return json({ error: 'empty' }, 400);
  if (o.contact && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.contact)) return json({ error: 'contact' }, 400);
  await ready(env);
  const id = crypto.randomUUID();
  const token = randomHex(24);
  await env.WELL_DB.prepare(
    'INSERT INTO offerings (id, token_hash, created, w, skills, exp, pass, need, place, time, reach, ex, vis, contact) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)'
  ).bind(id, await sha256(token), new Date().toISOString().slice(0, 10), JSON.stringify(o.w), o.skills, o.exp,
    o.pass, o.need, o.where, o.time, o.reach, JSON.stringify(o.ex), o.vis, o.contact || null).run();
  return json({ ok: true, key: id + '.' + token }, 201);
}

async function mine(request, env, key) {
  const [id, token] = String(key || '').split('.');
  if (!id || !token) return json({ error: 'not_found' }, 404);
  await ready(env);
  const row = await env.WELL_DB.prepare('SELECT * FROM offerings WHERE id = ?').bind(id).first();
  if (!row || !sameText(row.token_hash, await sha256(token))) return json({ error: 'not_found' }, 404);
  if (request.method === 'DELETE') {
    await env.WELL_DB.prepare('DELETE FROM offerings WHERE id = ?').bind(id).run();
    return json({ ok: true, withdrawn: true });
  }
  return json({ ok: true, offering: shape(row) });
}

async function steward(request, env) {
  const auth = request.headers.get('authorization') || '';
  if (!env.STEWARD_KEY || !sameText(auth, 'Bearer ' + env.STEWARD_KEY)) return json({ error: 'not_allowed' }, 401);
  await ready(env);
  const { results } = await env.WELL_DB.prepare('SELECT * FROM offerings ORDER BY created DESC LIMIT 500').all();
  return json({ ok: true, offerings: results.map(shape) });
}

// iNaturalist, fetched by the worker on the visitor's behalf, so visitors'
// browsers make no requests to iNaturalist or its photo hosts (GDPR).
const PHOTO_HOSTS = ['inaturalist-open-data.s3.amazonaws.com', 'static.inaturalist.org'];

async function cached(request, ctx, make) {
  const cache = caches.default;
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await make();
  if (res.ok) ctx.waitUntil(cache.put(request, res.clone()));
  return res;
}

async function inat(request, url, ctx) {
  if (request.method !== 'GET') return json({ error: 'not_found' }, 404);
  if (url.pathname === '/api/inat/observations') {
    return cached(request, ctx, async () => {
      const r = await fetch('https://api.inaturalist.org/v1/observations' + url.search, {
        headers: { accept: 'application/json', 'user-agent': 'RelationalRiver/1.0 (relationalriver.org)' },
      });
      if (!r.ok) return json({ error: 'upstream' }, 502);
      return new Response(await r.text(), {
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=86400' },
      });
    });
  }
  if (url.pathname === '/api/inat/places') {
    const q = (url.searchParams.get('q') || '').trim().slice(0, 60);
    if (q.length < 2) return json({ results: [] });
    return cached(request, ctx, async () => {
      const r = await fetch('https://api.inaturalist.org/v1/places/autocomplete?per_page=20&q=' + encodeURIComponent(q), {
        headers: { accept: 'application/json', 'user-agent': 'RelationalRiver/1.0 (relationalriver.org)' },
      });
      if (!r.ok) return json({ error: 'upstream' }, 502);
      const d = await r.json();
      // Prefer standard places (countries, regions, counties, towns) over people's own gardens and hotspots.
      const all = d.results || [];
      const standard = all.filter((p) => p.admin_level !== null && p.admin_level !== undefined);
      const results = (standard.length ? standard : all).slice(0, 6).map((p) => ({ id: p.id, name: p.display_name || p.name, loc: p.location || '' }));
      return new Response(JSON.stringify({ results }), {
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=604800' },
      });
    });
  }
  if (url.pathname === '/api/inat/photo') {
    let src;
    try { src = new URL(url.searchParams.get('u') || ''); } catch (e) { return json({ error: 'bad_request' }, 400); }
    if (src.protocol !== 'https:' || !PHOTO_HOSTS.includes(src.hostname) || !/^\/photos\//.test(src.pathname)) {
      return json({ error: 'bad_request' }, 400);
    }
    return cached(request, ctx, async () => {
      const r = await fetch(src.toString());
      if (!r.ok || !/^image\//.test(r.headers.get('content-type') || '')) return json({ error: 'upstream' }, 502);
      return new Response(r.body, {
        headers: { 'content-type': r.headers.get('content-type'), 'cache-control': 'public, max-age=604800' },
      });
    });
  }
  return json({ error: 'not_found' }, 404);
}

// Hylo: public groups and public events, read from Hylo's public GraphQL API by the worker
// (never from visitors' browsers), cached for an hour, and trimmed to what the River shows.
// Only what groups have chosen to make public is ever returned. Everything links back to Hylo.
const HYLO_API = 'https://hylo.com/noo/graphql';
const HYLO_EVENT_GROUPS = ['institute-of-relational-being'];
const HYLO_IMAGE_HOSTS = ['d3ngex8q79bk55.cloudfront.net'];

async function hyloQuery(query, variables) {
  // GraphQL over GET, so the request survives Hylo's redirects intact.
  const u = HYLO_API + '?query=' + encodeURIComponent(query) + '&variables=' + encodeURIComponent(JSON.stringify(variables || {}));
  const r = await fetch(u, { headers: { accept: 'application/json', 'user-agent': 'RelationalRiver/1.0 (relationalriver.org)' } });
  const text = await r.text();
  let d; try { d = JSON.parse(text); } catch (e) { throw new Error('upstream ' + r.status + ' ' + text.slice(0, 120)); }
  if (d.errors && !d.data) throw new Error('graphql ' + JSON.stringify(d.errors).slice(0, 240));
  return d.data || {};
}

function km(a, b) {
  const R = 6371, toR = Math.PI / 180;
  const dLat = (b.lat - a.lat) * toR, dLng = (b.lng - a.lng) * toR;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

function plain(text, n) {
  const s = String(text || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  const cut = s.slice(0, n - 1), sp = cut.lastIndexOf(' ');
  return (sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[,;:.\s]+$/, '') + '…';
}

function hyloImage(u) {
  try { const x = new URL(u || ''); return x.protocol === 'https:' && HYLO_IMAGE_HOSTS.includes(x.hostname) ? '/api/hylo/avatar?u=' + encodeURIComponent(x.toString()) : ''; } catch (e) { return ''; }
}

async function hyloGroups(url) {
  const lat = Math.round(parseFloat(url.searchParams.get('lat')) * 100) / 100;
  const lng = Math.round(parseFloat(url.searchParams.get('lng')) * 100) / 100;
  const radius = Math.min(150, Math.max(10, parseFloat(url.searchParams.get('km')) || 60));
  if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return json({ error: 'bad_request' }, 400);
  const dLat = radius / 111, dLng = radius / (111 * Math.max(0.2, Math.cos(lat * Math.PI / 180)));
  const box = [{ lat: lat - dLat, lng: lng - dLng }, { lat: lat + dLat, lng: lng + dLng }];
  const fields = 'items { id name slug description purpose location avatarUrl memberCount locationObject { center { lat lng } city region country } }';
  const q = 'query ($near: PointInput, $box: [PointInput]) { groups(nearCoord: $near, boundingBox: $box, sortBy: "nearest", allowedInPublic: true, first: 24) { ' + fields + ' } }';
  let data;
  try { data = await hyloQuery(q, { near: { lat, lng }, box }); }
  catch (e) {
    // If the public listing filter isn't available, fall back to public groups only.
    data = await hyloQuery(q.replace(' allowedInPublic: true,', ''), { near: { lat, lng }, box });
  }
  const here = { lat, lng };
  const groups = ((data.groups && data.groups.items) || []).map((g) => {
    const c = g.locationObject && g.locationObject.center;
    const at = c && isFinite(parseFloat(c.lat)) ? { lat: parseFloat(c.lat), lng: parseFloat(c.lng) } : null;
    return {
      name: plain(g.name, 90), slug: g.slug,
      about: plain(g.purpose || g.description, 220),
      where: plain(g.location || [g.locationObject && g.locationObject.city, g.locationObject && g.locationObject.region].filter(Boolean).join(', '), 80),
      members: g.memberCount || 0,
      avatar: hyloImage(g.avatarUrl),
      km: at ? Math.round(km(here, at)) : null,
      url: 'https://www.hylo.com/groups/' + encodeURIComponent(g.slug),
    };
  }).filter((g) => g.slug && g.km !== null && g.km <= radius).slice(0, 12);
  return new Response(JSON.stringify({ groups, radius, source: 'Hylo public groups' }), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=3600' },
  });
}

async function hyloEvents(url) {
  const slug = url.searchParams.get('group') || HYLO_EVENT_GROUPS[0];
  if (!HYLO_EVENT_GROUPS.includes(slug)) return json({ error: 'bad_request' }, 400);
  const q = 'query ($slugs: [String], $after: Date) { posts(groupSlugs: $slugs, types: ["event"], afterTime: $after, sortBy: "start_time", order: "ASC", first: 12) { items { id title details startTime endTime timezone location meetingLink isPublic } } }';
  const data = await hyloQuery(q, { slugs: [slug], after: new Date().toISOString() });
  const now = Date.now();
  const events = ((data.posts && data.posts.items) || []).filter((p) => p.isPublic !== false).map((p) => ({
    title: plain(p.title, 140), about: plain(p.details, 260),
    start: p.startTime || null, end: p.endTime || null, tz: p.timezone || '',
    where: plain(p.location, 100), online: !!p.meetingLink,
    url: 'https://www.hylo.com/post/' + encodeURIComponent(p.id),
  })).filter((e) => e.start && Date.parse(e.end || e.start) >= now).slice(0, 8);
  return new Response(JSON.stringify({ events, group: slug, groupUrl: 'https://www.hylo.com/groups/' + slug, source: 'Hylo public events' }), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=3600' },
  });
}

async function hylo(request, url, ctx) {
  if (request.method !== 'GET') return json({ error: 'not_found' }, 404);
  if (url.pathname === '/api/hylo/groups') return cached(request, ctx, () => hyloGroups(url));
  if (url.pathname === '/api/hylo/events') return cached(request, ctx, () => hyloEvents(url));
  if (url.pathname === '/api/hylo/avatar') {
    let src; try { src = new URL(url.searchParams.get('u') || ''); } catch (e) { return json({ error: 'bad_request' }, 400); }
    if (src.protocol !== 'https:' || !HYLO_IMAGE_HOSTS.includes(src.hostname)) return json({ error: 'bad_request' }, 400);
    return cached(request, ctx, async () => {
      const r = await fetch(src.toString());
      if (!r.ok || !/^image\//.test(r.headers.get('content-type') || '')) return json({ error: 'upstream' }, 502);
      return new Response(r.body, { headers: { 'content-type': r.headers.get('content-type'), 'cache-control': 'public, max-age=604800' } });
    });
  }
  return json({ error: 'not_found' }, 404);
}

// Still frames for films the River features, fetched by the worker so visitors' browsers
// make no request to YouTube until they choose to press play.
const FILM_STILLS = { '-xr9rIQxwj4': 'The Great Simplification' };
async function still(request, url, ctx) {
  const v = url.searchParams.get('v') || '';
  if (!Object.prototype.hasOwnProperty.call(FILM_STILLS, v)) return json({ error: 'bad_request' }, 400);
  return cached(request, ctx, async () => {
    for (const size of ['maxresdefault', 'hqdefault']) {
      const r = await fetch('https://i.ytimg.com/vi/' + encodeURIComponent(v) + '/' + size + '.jpg');
      if (r.ok && /^image\//.test(r.headers.get('content-type') || '')) {
        return new Response(r.body, { headers: { 'content-type': r.headers.get('content-type'), 'cache-control': 'public, max-age=604800' } });
      }
    }
    return json({ error: 'upstream' }, 502);
  });
}

// Ways in: a cookie-free tally of journeys begun and arrived, per inlet and day. No IP, no identifiers.
const INLET_SLUGS = ["el-nino", "climate-weather", "whos-missing", "energy-family-tree", "money-sleep", "tree-vs-ai", "scroll-swap", "tonight-sky", "first-rain", "what-water", "houseplant", "rate-crow", "relational-resources", "naming-time"];
const INLET_SCHEMA = 'CREATE TABLE IF NOT EXISTS inlet_counts (day TEXT NOT NULL, inlet TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, inlet, kind))';
async function inletTick(request, env) {
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: 'bad_request' }, 400); }
  if (!b || INLET_SLUGS.indexOf(b.i) < 0 || ['start', 'arrive'].indexOf(b.e) < 0) return json({ error: 'bad_request' }, 400);
  await env.WELL_DB.prepare(INLET_SCHEMA).run();
  await env.WELL_DB.prepare('INSERT INTO inlet_counts (day, inlet, kind, n) VALUES (?, ?, ?, 1) ON CONFLICT(day, inlet, kind) DO UPDATE SET n = n + 1')
    .bind(new Date().toISOString().slice(0, 10), b.i, b.e).run();
  return json({ ok: true });
}
async function inletCounts(env) {
  await env.WELL_DB.prepare(INLET_SCHEMA).run();
  const { results } = await env.WELL_DB.prepare('SELECT inlet, kind, SUM(n) AS n FROM inlet_counts GROUP BY inlet, kind').all();
  const out = {};
  results.forEach(function (r) { (out[r.inlet] = out[r.inlet] || { start: 0, arrive: 0 })[r.kind] = r.n; });
  return new Response(JSON.stringify({ ok: true, counts: out }), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=300' } });
}

// ---- RR's pulse: daily totals of visits by people (see js/pulse.js) ----
// Only totals are kept: day, page, country (from Cloudflare, two letters) and a broad kind of source.
// No cookie, no identifiers, no IP address. Totals are kept so RR can see how the River grows over years.
const PULSE_SCHEMA = 'CREATE TABLE IF NOT EXISTS pulse_counts (day TEXT NOT NULL, page TEXT NOT NULL, country TEXT NOT NULL, source TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, page, country, source))';
const SOURCES = [
  [/(^|\.)(chatgpt\.com|openai\.com|claude\.ai|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/, 'AI assistants'],
  [/(^|\.)substack\.com$/, 'Substack'],
  [/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|ecosia\.org|search\.yahoo\.com|search\.brave\.com|startpage\.com|qwant\.com|kagi\.com)$/, 'Search engines'],
  [/(^|\.)(facebook\.com|fb\.com|instagram\.com|threads\.net|threads\.com)$/, 'Facebook, Instagram, Threads'],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'LinkedIn'],
  [/(^|\.)hylo\.com$/, 'Hylo'],
  [/(^|\.)(x\.com|twitter\.com|t\.co)$/, 'X'],
  [/(^|\.)bsky\.app$/, 'Bluesky'],
  [/(^|\.)reddit\.com$/, 'Reddit'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'],
  [/(^|\.)instituteofrelationalbeing\.org$/, 'IRB website'],
  [/(^|\.)(mail\.google\.com|outlook\.live\.com|outlook\.office\.com|mail\.proton\.me|mail\.yahoo\.com)$/, 'Email'],
];
function pulseSource(r) {
  if (!r) return 'Direct or app';
  if (r === 'within') return 'within';
  if (!/^[a-z0-9.-]{1,120}$/.test(r)) return 'Other websites';
  for (const [re, name] of SOURCES) { if (re.test(r)) return name; }
  return 'Other websites';
}
async function pulse(request, env) {
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: 'bad_request' }, 400); }
  const page = String((b && b.p) || '');
  if (!/^\/[a-z0-9\-\/]{0,60}$/.test(page)) return json({ error: 'bad_request' }, 400);
  const country = (request.cf && /^[A-Z]{2}$/.test(request.cf.country || '')) ? request.cf.country : 'XX';
  await env.WELL_DB.prepare(PULSE_SCHEMA).run();
  await env.WELL_DB.prepare('INSERT INTO pulse_counts (day, page, country, source, n) VALUES (?, ?, ?, ?, 1) ON CONFLICT(day, page, country, source) DO UPDATE SET n = n + 1')
    .bind(new Date().toISOString().slice(0, 10), page, country, pulseSource(String((b && b.r) || '').toLowerCase())).run();
  return json({ ok: true });
}

// A summary of signs of people, between two days (inclusive): visits, where they came from,
// countries, pages, journeys through the ways in, Well offerings and offerings to the River.
async function pulseSummary(env, from, to) {
  await env.WELL_DB.prepare(PULSE_SCHEMA).run();
  await env.WELL_DB.prepare(INLET_SCHEMA).run();
  await suggestReady(env);
  await ready(env);
  const db = env.WELL_DB, R = 'day >= ? AND day <= ?';
  const one = async (sql, ...a) => (await db.prepare(sql).bind(...a).first()) || {};
  const all = async (sql, ...a) => (await db.prepare(sql).bind(...a).all()).results || [];
  return {
    from, to,
    arrivals: (await one('SELECT COALESCE(SUM(n),0) AS n FROM pulse_counts WHERE ' + R + " AND source != 'within'", from, to)).n,
    pages_lingered: (await one('SELECT COALESCE(SUM(n),0) AS n FROM pulse_counts WHERE ' + R, from, to)).n,
    countries: await all('SELECT country, SUM(n) AS n FROM pulse_counts WHERE ' + R + ' GROUP BY country ORDER BY n DESC', from, to),
    sources: await all('SELECT source, SUM(n) AS n FROM pulse_counts WHERE ' + R + " AND source != 'within' GROUP BY source ORDER BY n DESC", from, to),
    pages: await all('SELECT page, SUM(n) AS n FROM pulse_counts WHERE ' + R + ' GROUP BY page ORDER BY n DESC LIMIT 20', from, to),
    by_month: await all("SELECT substr(day,1,7) AS month, SUM(CASE WHEN source != 'within' THEN n ELSE 0 END) AS arrivals, SUM(n) AS pages_lingered FROM pulse_counts WHERE " + R + ' GROUP BY month ORDER BY month', from, to),
    ways_in: await all('SELECT inlet, kind, SUM(n) AS n FROM inlet_counts WHERE ' + R + ' GROUP BY inlet, kind ORDER BY inlet', from, to),
    well_offerings: (await one('SELECT COUNT(*) AS n FROM offerings WHERE created >= ? AND created <= ?', from, to)).n,
    river_offerings: (await one('SELECT COUNT(*) AS n FROM suggestions WHERE created >= ? AND created <= ?', from, to)).n,
    stories: (await one("SELECT COUNT(*) AS n FROM suggestions WHERE kind = 'story' AND created >= ? AND created <= ?", from, to)).n,
    stories_to_share: (await one("SELECT COUNT(*) AS n FROM suggestions WHERE kind = 'story' AND share IN ('anon','named') AND created >= ? AND created <= ?", from, to)).n,
  };
}
async function pulseSteward(request, env, url) {
  const auth = request.headers.get('authorization') || '';
  if (!env.STEWARD_KEY || !sameText(auth, 'Bearer ' + env.STEWARD_KEY)) return json({ error: 'not_allowed' }, 401);
  const day = /^\d{4}-\d{2}-\d{2}$/;
  const to = day.test(url.searchParams.get('to') || '') ? url.searchParams.get('to') : new Date().toISOString().slice(0, 10);
  const from = day.test(url.searchParams.get('from') || '') ? url.searchParams.get('from') : '2026-01-01';
  return json({ ok: true, pulse: await pulseSummary(env, from, to) });
}

// On the first of each month, a short letter to info@ with last month's pulse.
function countryName(c) {
  if (c === 'XX') return 'Unknown';
  try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(c) || c; } catch (e) { return c; }
}
async function monthlyPulse(env) {
  if (!env.RIVER_MAIL || !env.WELL_DB) return;
  const now = new Date();
  const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const last = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0));
  const from = first.toISOString().slice(0, 10), to = last.toISOString().slice(0, 10);
  const label = first.toLocaleString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const s = await pulseSummary(env, from, to);
  const inlets = {};
  s.ways_in.forEach((r) => { (inlets[r.inlet] = inlets[r.inlet] || { start: 0, arrive: 0 })[r.kind] = r.n; });
  const none = (a) => (a.length ? a : ['  none yet']);
  const lines = [
    'Good present to you.',
    '',
    'Here is how the Relational River was visited in ' + label + '.',
    'These are visits by people: a page counts only when it stayed open for twenty seconds and someone scrolled, tapped or typed. So they are a floor, not a ceiling.',
    '',
    'Visits that arrived from outside RR: ' + s.arrivals,
    'Pages lingered with, in all: ' + s.pages_lingered,
    'Countries: ' + s.countries.length,
    '',
    'Where visits came from:',
    ...none(s.sources.map((r) => '  ' + r.source + ': ' + r.n)),
    '',
    'Countries:',
    ...none(s.countries.slice(0, 20).map((r) => '  ' + countryName(r.country) + ': ' + r.n)),
    '',
    'Most visited waters:',
    ...none(s.pages.slice(0, 12).map((r) => '  ' + (r.page === '/' ? 'The arrival' : r.page) + ': ' + r.n)),
    '',
    'Ways in, journeys begun and arrived:',
    ...(Object.keys(inlets).length ? Object.keys(inlets).map((k) => '  ' + k + ': ' + inlets[k].start + ' begun, ' + inlets[k].arrive + ' arrived') : ['  none this month']),
    '',
    'Offerings poured into the Well: ' + s.well_offerings,
    'Offerings to the River (suggestions): ' + s.river_offerings,
    'Stories of what the River has meant to people: ' + s.stories + (s.stories ? ' (' + s.stories_to_share + ' may be shared)' : ''),
    '',
    'With care, from RR.',
  ];
  const subject = 'RR’s pulse for ' + label;
  const raw = [
    'From: Relational River <' + MAIL_FROM + '>',
    'To: ' + MAIL_TO,
    'Subject: =?UTF-8?B?' + b64(subject) + '?=',
    'Date: ' + new Date().toUTCString(),
    'Message-ID: <pulse-' + from + '-' + crypto.randomUUID() + '@relationalriver.org>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
  ].join('\r\n') + '\r\n\r\n' + (b64(lines.join('\n')).match(/.{1,76}/g) || []).join('\r\n');
  await env.RIVER_MAIL.send(new EmailMessage(MAIL_FROM, MAIL_TO, raw));
}

// ---- Offerings to the River: suggestions sent from any page ----
// Kept in the same D1 database. If the RIVER_MAIL send-email binding exists (Cloudflare Email Routing,
// with info@instituteofrelationalbeing.org verified as a destination), each one is also emailed there.
// Kept for one year. Nothing about the sender is stored beyond what they choose to write.
const SUGGEST_SCHEMA = `CREATE TABLE IF NOT EXISTS suggestions (
  id TEXT PRIMARY KEY, created TEXT NOT NULL, kind TEXT NOT NULL, page TEXT, text TEXT NOT NULL,
  link TEXT, name TEXT, contact TEXT, emailed INTEGER NOT NULL DEFAULT 0, share TEXT
)`;
// Tables made before stories existed gain the share column the first time it is needed.
async function suggestReady(env) {
  await env.WELL_DB.prepare(SUGGEST_SCHEMA).run();
  try { await env.WELL_DB.prepare('ALTER TABLE suggestions ADD COLUMN share TEXT').run(); } catch (e) {}
}
const KINDS = {
  spring: 'A spring (an offering with a closing date)', group: 'A group or circle', current: 'A kindred platform or network',
  canal: 'A guided path for the Canal', tributary: 'A film, talk or reading', wellspring: 'A wellspring', entry: 'A change to an entry',
  bay: 'Something for Wyrdos Bay', word: 'A River word', care: 'A question or concern', idea: 'An idea for the River',
  pour: 'Would like to pour into the Well', story: 'What the River has meant to someone', woo: 'A Woo for Wooville',
  becoming: 'A wish for the River’s becoming (from the Becoming Quest)',
  quest: 'An idea for the River’s quests (from the Becoming Quest)',
  pigeon: 'Word by pigeon: something sought with the spyglass and not found',
};
const SHARE = { private: 'No, just for IRB to read', anon: 'Yes, IRB may share it without their name', named: 'Yes, IRB may share it with their name' };
const MAIL_TO = 'info@instituteofrelationalbeing.org';
const MAIL_FROM = 'river@relationalriver.org';

function b64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
}

async function mailSuggestion(env, x) {
  if (!env.RIVER_MAIL) return false;
  const subject = 'Offered to the River: ' + (KINDS[x.kind] || 'an idea').replace(/^A /, 'a ').replace(/^An /, 'an ');
  const body = [
    'Someone offered this to the Relational River' + (x.page ? ', from ' + x.page : '') + ':',
    '',
    'What: ' + (KINDS[x.kind] || x.kind),
    '',
    x.text,
    '',
    x.link ? 'Link: ' + x.link : '',
    x.name ? 'Name: ' + x.name : '',
    x.share ? 'May IRB share it? ' + SHARE[x.share] : '',
    x.contact ? 'To reply: ' + x.contact : 'They left no way to reply.',
    '',
    '(Sent from the Relational River. Offerings are kept for one year.)',
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
  const headers = [
    'From: Relational River <' + MAIL_FROM + '>',
    'To: ' + MAIL_TO,
    x.contact ? 'Reply-To: ' + x.contact : '',
    'Subject: =?UTF-8?B?' + b64(subject) + '?=',
    'Date: ' + new Date().toUTCString(),
    'Message-ID: <' + x.id + '@relationalriver.org>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
  ].filter(Boolean).join('\r\n');
  const raw = headers + '\r\n\r\n' + (b64(body).match(/.{1,76}/g) || []).join('\r\n');
  await env.RIVER_MAIL.send(new EmailMessage(MAIL_FROM, MAIL_TO, raw));
  return true;
}

async function suggest(request, env, ctx) {
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: 'bad_request' }, 400); }
  if (!b || typeof b !== 'object') return json({ error: 'bad_request' }, 400);
  if (b.website) return json({ ok: true }); // the field people never see: quietly ignore robots
  if (typeof b.dwell === 'number' && b.dwell < 2500) return json({ ok: true }); // sent faster than anyone could type
  const x = {
    id: crypto.randomUUID(), created: new Date().toISOString().slice(0, 10),
    kind: Object.prototype.hasOwnProperty.call(KINDS, b.kind) ? b.kind : 'idea',
    page: clean(b.page, 80).replace(/[^\w\-\/#]/g, ''), text: clean(b.text, 2000), link: clean(b.link, 400),
    name: clean(b.name, 80), contact: clean(b.contact, 200),
    share: Object.prototype.hasOwnProperty.call(SHARE, b.share) ? b.share : '',
  };
  if (x.kind === 'story' && !x.share) x.share = 'private';
  if (x.share === 'named' && !x.name) x.share = 'anon';
  if (x.text.length < 3) return json({ error: 'empty' }, 400);
  if (x.link && !/^https?:\/\/[^\s]+$/i.test(x.link)) x.link = '';
  if (x.contact && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.contact)) return json({ error: 'contact' }, 400);
  await suggestReady(env);
  await env.WELL_DB.prepare('INSERT INTO suggestions (id, created, kind, page, text, link, name, contact, share) VALUES (?,?,?,?,?,?,?,?,?)')
    .bind(x.id, x.created, x.kind, x.page || null, x.text, x.link || null, x.name || null, x.contact || null, x.share || null).run();
  ctx.waitUntil((async () => {
    try { if (await mailSuggestion(env, x)) { await env.WELL_DB.prepare('UPDATE suggestions SET emailed = 1 WHERE id = ?').bind(x.id).run(); } } catch (e) { console.error('offer email failed', e && e.message); }
  })());
  return json({ ok: true }, 201);
}

async function suggestSteward(request, env) {
  const auth = request.headers.get('authorization') || '';
  if (!env.STEWARD_KEY || !sameText(auth, 'Bearer ' + env.STEWARD_KEY)) return json({ error: 'not_allowed' }, 401);
  await env.WELL_DB.prepare(SUGGEST_SCHEMA).run();
  const { results } = await env.WELL_DB.prepare('SELECT * FROM suggestions ORDER BY created DESC LIMIT 500').all();
  return json({ suggestions: results, mail: !!env.RIVER_MAIL });
}

// Offerings are kept no longer than three years.
async function tidy(env) {
  if (!env.WELL_DB) return;
  await ready(env);
  const cutoff = new Date(Date.now() - 3 * 365 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  await env.WELL_DB.prepare('DELETE FROM offerings WHERE created < ?').bind(cutoff).run();
  await env.WELL_DB.prepare(SUGGEST_SCHEMA).run();
  const yearAgo = new Date(Date.now() - 365 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  await env.WELL_DB.prepare('DELETE FROM suggestions WHERE created < ?').bind(yearAgo).run();
}

const MONTHLY_CRON = '23 15 1 * *';

export default {
  async scheduled(event, env, ctx) {
    if (event.cron === MONTHLY_CRON) { ctx.waitUntil(monthlyPulse(env).catch((e) => console.error('pulse letter failed', e && e.message))); return; }
    ctx.waitUntil(tidy(env));
  },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/still') {
      try { return await still(request, url, ctx); } catch (e) { return json({ error: 'upstream' }, 502); }
    }
    if (url.pathname.startsWith('/api/hylo/')) {
      try { return await hylo(request, url, ctx); } catch (e) { return json({ error: 'upstream', detail: String(e && e.message || e).slice(0, 300) }, 502); }
    }
    if (url.pathname.startsWith('/api/inat/')) {
      try { return await inat(request, url, ctx); } catch (e) { return json({ error: 'server' }, 500); }
    }
    if (url.pathname.startsWith('/api/')) {
      if (!env.WELL_DB) return json({ error: 'not_connected' }, 503);
      try {
        if (url.pathname === '/api/well/offering' && request.method === 'POST') return await pour(request, env);
        if (url.pathname === '/api/well/mine' && (request.method === 'GET' || request.method === 'DELETE')) {
          return await mine(request, env, request.headers.get('x-well-key'));
        }
        if (url.pathname === '/api/well/steward' && request.method === 'GET') return await steward(request, env);
        if (url.pathname === '/api/suggest' && request.method === 'POST') return await suggest(request, env, ctx);
        if (url.pathname === '/api/suggest/steward' && request.method === 'GET') return await suggestSteward(request, env);
        if (url.pathname === '/api/inlet' && request.method === 'POST') return await inletTick(request, env);
        if (url.pathname === '/api/pulse' && request.method === 'POST') return await pulse(request, env);
        if (url.pathname === '/api/steward/pulse' && request.method === 'GET') return await pulseSteward(request, env, url);
        if (url.pathname === '/api/inlet/counts' && request.method === 'GET') return await inletCounts(env);
        return json({ error: 'not_found' }, 404);
      } catch (e) {
        return json({ error: 'server' }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
