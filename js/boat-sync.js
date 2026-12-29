/*
 * Your Boat, kept with an IRB account.
 *
 * Sign-in is a one-time code sent by email (no passwords). The Boat is stored in the
 * Institute of Relational Being's account home (Supabase, in the EU), where row level
 * security lets each collaborator reach only their own Boat. The same account can open
 * ReBe, and neither ever requires the other.
 *
 * Written by hand, with no outside libraries, so nothing else loads into the River.
 * The publishable key below is meant to be public: it can only do what the database's
 * row level security allows.
 */
(function () {
  'use strict';
  var URL = 'https://xejsnwvqzijexnungonw.supabase.co';
  var KEY = 'sb_publishable_OEKhbWjd_qltl0Na6AR_pQ_A-Kzlgnn';
  var SKEY = 'rr.irb.session', BKEY = 'rr.boat.v1';

  function store(k, v) { try { if (v == null) { localStorage.removeItem(k); } else { localStorage.setItem(k, JSON.stringify(v)); } } catch (e) {} }
  function load(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }

  function friendly(status, body) {
    var m = (body && (body.msg || body.message || body.error_description || body.error)) || '';
    if (status === 429 || /security purposes|rate limit/i.test(m)) { return 'Please wait a minute before asking for another code.'; }
    if (/expired|invalid/i.test(m) && /token|otp|code/i.test(m)) { return 'That code didn’t work. It may have expired. Ask for a new one and try again.'; }
    if (/email.*invalid|invalid.*email|validate email/i.test(m)) { return 'That email address doesn’t look quite right.'; }
    if (status >= 500 && /email|smtp|domain|send/i.test(m)) { return 'The code email couldn’t be sent just now. Please try again later.'; }
    if (status >= 500) { return 'The account home had a hiccup. Please try again in a moment.'; }
    if (status === 401 || /jwt expired/i.test(m)) { return 'Your sign-in has gently expired. Please sign in again on Your Boat, then try once more.'; }
    if (status === 0) { return 'The River couldn’t reach the account home. Please check your connection and try again.'; }
    return 'Something went wrong. Please try again in a moment.';
  }

  function call(path, opts) {
    opts = opts || {};
    var headers = { apikey: KEY, 'Content-Type': 'application/json' };
    if (opts.token) { headers.Authorization = 'Bearer ' + opts.token; }
    for (var h in (opts.headers || {})) { headers[h] = opts.headers[h]; }
    return fetch(URL + path, { method: opts.method || 'GET', headers: headers, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (res) {
        return res.text().then(function (t) {
          var body = null; try { body = t ? JSON.parse(t) : null; } catch (e) { body = null; }
          if (!res.ok) { var err = new Error(friendly(res.status, body)); err.status = res.status; throw err; }
          return body;
        });
      }, function () { var err = new Error(friendly(0)); err.status = 0; throw err; });
  }

  function keep(s) {
    var sess = { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || (Math.floor(Date.now() / 1000) + (s.expires_in || 3600)),
      user_id: s.user && s.user.id, email: s.user && s.user.email };
    var old = load(SKEY);
    if (!sess.user_id && old) { sess.user_id = old.user_id; sess.email = old.email; }
    store(SKEY, sess);
    return sess;
  }

  var refreshing = null;
  function token() {
    var s = load(SKEY);
    if (!s) { return Promise.reject(new Error('Not signed in')); }
    if (s.expires_at - 90 > Date.now() / 1000) { return Promise.resolve(s); }
    if (!refreshing) {
      refreshing = call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh_token } })
        .then(function (r) { refreshing = null; return keep(r); }, function (e) { refreshing = null; if (e.status === 400 || e.status === 401 || e.status === 403) { store(SKEY, null); } throw e; });
    }
    return refreshing;
  }

  // Lists are joined by id; nothing either side added is lost.
  function merge(a, b) {
    var out = JSON.parse(JSON.stringify(a || {})), byId = function (list) { var m = {}; (list || []).forEach(function (x) { if (x && x.id) { m[x.id] = x; } }); return m; };
    ['tending', 'stars', 'gathered', 'moons', 'wake', 'log', 'offerings'].forEach(function (k) {
      var m = byId(out[k]);
      (b[k] || []).forEach(function (x) {
        if (!x || !x.id) { return; }
        if (!m[x.id]) { m[x.id] = x; return; }
        if (k === 'tending') {
          var seen = {}, notes = (m[x.id].notes || []).concat(x.notes || []).filter(function (n) { var key = n.at + '|' + n.text; if (seen[key]) { return false; } seen[key] = 1; return true; });
          notes.sort(function (p, q) { return p.at < q.at ? -1 : 1; });
          m[x.id].notes = notes;
        }
      });
      out[k] = Object.keys(m).map(function (id) { return m[id]; }).sort(function (p, q) { return (p.at || '') < (q.at || '') ? -1 : 1; });
    });
    var seenB = {}; out.began = (out.began || []).concat(b.began || []).filter(function (x) { if (!x || seenB[x.at]) { return false; } seenB[x.at] = 1; return true; }).sort(function (p, q) { return p.at < q.at ? -1 : 1; });
    out.name = b.name || out.name || '';
    out.look = b.look || out.look || '';
    if (b.lunar !== undefined) { out.lunar = b.lunar; }
    if (b.wyrd || out.wyrd) {
      var wa = out.wyrd || {}, wb = b.wyrd || {}, early = function (x, y) { return x && y ? (x < y ? x : y) : (x || y); }, both = function (x, y) { var r = {}; x = x || {}; y = y || {}; Object.keys(x).concat(Object.keys(y)).forEach(function (k) { r[k] = early(x[k], y[k]); }); return r; };
      out.wyrd = { drift: both(wa.drift, wb.drift), frags: both(wa.frags, wb.frags) };
      if (early(wa.arrived, wb.arrived)) { out.wyrd.arrived = early(wa.arrived, wb.arrived); }
      if (early(wa.stirred, wb.stirred)) { out.wyrd.stirred = early(wa.stirred, wb.stirred); }
      if (early(wa.sought, wb.sought)) { out.wyrd.sought = early(wa.sought, wb.sought); }
      if (wa.quests || wb.quests) { out.wyrd.quests = both(wa.quests, wb.quests); }
      if (wa.carried || wb.carried) { out.wyrd.carried = both(wa.carried, wb.carried); }
    }
    if (b.kin || out.kin) {
      var ka = out.kin || {}, kb = b.kin || {}, uni = function (x, y, key) { var m = {}; (x || []).concat(y || []).forEach(function (e) { if (e) { m[key(e)] = e; } }); return Object.keys(m).map(function (q) { return m[q]; }); };
      out.kin = { being: kb.being || ka.being || '', since: [ka.since, kb.since].filter(Boolean).sort()[0] || '', round: Math.max(ka.round || 1, kb.round || 1),
        done: uni(ka.done, kb.done, function (e) { return e.b + '|' + e.r; }), visits: uni(ka.visits, kb.visits, function (e) { return e.r + '|' + e.at; }),
        notes: uni(ka.notes, kb.notes, function (e) { return e.id || (e.at + '|' + e.b); }).sort(function (p, q) { return (p.at || '') < (q.at || '') ? -1 : 1; }) };
    }
    // The Becoming Quest: the latest of each seed wins, from either side.
    if (b.quest || out.quest) { out.quest = window.RiverQuest ? window.RiverQuest.join(out.quest, b.quest) : (b.quest || out.quest); }
    out.launched = [out.launched, b.launched].filter(Boolean).sort()[0] || new Date().toISOString();
    out.v = 1;
    return out;
  }

  function plain(boat) { var c = JSON.parse(JSON.stringify(boat)); delete c.dirty; delete c.synced; c.kind = 'account'; return c; }

  var RB = {
    session: function () { return load(SKEY); },
    signedIn: function () { return !!load(SKEY); },
    email: function () { var s = load(SKEY); return s ? s.email : ''; },
    sendCode: function (email) {
      return call('/auth/v1/otp', { method: 'POST', body: { email: String(email || '').trim().toLowerCase(), create_user: true } });
    },
    // Sign in with Hylo: Hylo's page, then IRB's hylo-auth function (which alone holds Hylo's secret)
    // sends the collaborator back here with a one-time token in the address fragment.
    hyloSignIn: function () { location.href = URL + '/functions/v1/hylo-auth/start?to=river'; },
    hyloMessage: function () { try { var m = sessionStorage.getItem('rr.hylo.msg') || ''; sessionStorage.removeItem('rr.hylo.msg'); return m; } catch (e) { return ''; } },
    verify: function (email, code) {
      return call('/auth/v1/verify', { method: 'POST', body: { type: 'email', email: String(email || '').trim().toLowerCase(), token: String(code || '').replace(/\D/g, '') } })
        .then(function (r) { if (!r || !r.access_token) { throw new Error(friendly(403, { msg: 'invalid token' })); } return keep(r); });
    },
    pull: function () {
      return token().then(function (s) { return call('/rest/v1/river_boats?select=boat,updated_at&owner_id=eq.' + s.user_id, { token: s.access_token }); })
        .then(function (rows) { return rows && rows[0] ? rows[0] : null; });
    },
    push: function (boat) {
      return token().then(function (s) {
        return call('/rest/v1/river_boats?on_conflict=owner_id', { method: 'POST', token: s.access_token,
          headers: { Prefer: 'resolution=merge-duplicates,return=representation' }, body: { owner_id: s.user_id, boat: plain(boat) } });
      }).then(function (rows) { return rows && rows[0] ? rows[0].updated_at : null; });
    },
    // Bring this device's Boat and the account's Boat together, and keep both in step.
    sync: function () {
      var local = load(BKEY);
      return RB.pull().then(function (row) {
        var serverChanged = row && (!local || row.updated_at !== local.synced);
        var localChanged = local && (local.dirty || !local.synced);
        var next;
        if (!row && !local) { return null; }
        if (!row || (localChanged && !serverChanged)) { next = local; }
        else if (!local || (serverChanged && !localChanged)) { next = row.boat; next.synced = row.updated_at; next.kind = 'account'; next.dirty = false; store(BKEY, next); return next; }
        // A Boat started on this device that has never been with the account: the account's Boat keeps its name, look
        // and Being, and everything gathered here joins it.
        else if (localChanged && serverChanged && !local.synced) { next = merge(local, row.boat); }
        else if (localChanged && serverChanged) { next = merge(row.boat, local); }
        else { return local; }
        return RB.push(next).then(function (at) { next = plain(next); next.synced = at; next.dirty = false; store(BKEY, next); return next; });
      });
    },
    // Pages call this after changing the Boat, so it reaches the account soon after.
    touched: function () {
      if (!RB.signedIn()) { return; }
      clearTimeout(RB._t);
      RB._t = setTimeout(function () { RB.sync().catch(function () {}); }, 500);
    },
    sinkRemote: function () {
      return token().then(function (s) {
        return call('/rest/v1/harbour_boats?owner_id=eq.' + s.user_id, { method: 'DELETE', token: s.access_token }).catch(function () {})
          .then(function () { return call('/rest/v1/wyrd_moorings?owner_id=eq.' + s.user_id, { method: 'DELETE', token: s.access_token }).catch(function () {}); })
          .then(function () { return call('/rest/v1/river_boats?owner_id=eq.' + s.user_id, { method: 'DELETE', token: s.access_token }); });
      });
    },
    // ---- The Harbour: Boats their owners have opened to others ----
    // Only what the owner writes on their Harbour card is public; nothing from the private Boat is shared.
    HARBOUR_COLS: 'owner_id,display_name,working_on,invitation,place,themes,hylo_url,look,keeps,updated_at',
    harbourMine: function () {
      return token().then(function (s) { return call('/rest/v1/harbour_boats?select=' + RB.HARBOUR_COLS + ',hidden&owner_id=eq.' + s.user_id, { token: s.access_token }); })
        .then(function (rows) { return rows && rows[0] ? rows[0] : null; });
    },
    harbourSave: function (card) {
      return token().then(function (s) {
        var body = { owner_id: s.user_id, display_name: card.display_name, working_on: card.working_on, invitation: card.invitation || null,
          place: card.place || null, themes: card.themes || [], hylo_url: card.hylo_url || null, look: card.look || null, keeps: card.keeps || [] };
        return call('/rest/v1/harbour_boats?on_conflict=owner_id', { method: 'POST', token: s.access_token, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: body });
      });
    },
    // Keep a moored card's look and keepsakes in step with the Boat itself.
    harbourRefresh: function (card, boat) {
      var L = window.RiverBoatLooks; if (!card || !boat || !L) { return Promise.resolve(false); }
      var look = L.lookOf(boat), keeps = L.keepsakesFor(boat);
      var same = card.look === look && (card.keeps || []).slice().sort().join() === keeps.slice().sort().join();
      if (same) { return Promise.resolve(false); }
      return RB.harbourSave({ display_name: card.display_name, working_on: card.working_on, invitation: card.invitation, place: card.place, themes: card.themes || [], hylo_url: card.hylo_url, look: look, keeps: keeps }).then(function () { return true; });
    },
    harbourLeave: function () {
      return token().then(function (s) { return call('/rest/v1/harbour_boats?owner_id=eq.' + s.user_id, { method: 'DELETE', token: s.access_token }); });
    },
    harbourList: function () {
      return call('/rest/v1/harbour_boats?select=' + RB.HARBOUR_COLS + '&order=updated_at.desc&limit=300');
    },
    harbourReport: function (ownerId, reason) {
      return call('/rest/v1/harbour_reports', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: { owner_id: ownerId, reason: String(reason || '').slice(0, 500) || null } });
    },
    // ---- Quiet thanks: anonymous to the receiver, once per Boat per week, never counted in public ----
    harbourThank: function (ownerId) {
      return token().then(function (s) { return call('/rest/v1/harbour_thanks', { method: 'POST', token: s.access_token, headers: { Prefer: 'return=minimal' }, body: { to_owner: ownerId } }); })
        .catch(function (e) { if (e.status === 409) { return null; } throw e; });
    },
    harbourThanksSent: function () {
      var d = new Date(), day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day);
      var week = d.toISOString().slice(0, 10);
      return token().then(function (s) { return call('/rest/v1/harbour_thanks?select=to_owner&week=eq.' + week + '&from_owner=eq.' + s.user_id, { token: s.access_token }); })
        .then(function (rows) { return (rows || []).map(function (r) { return r.to_owner; }); });
    },
    harbourThanksReceived: function () {
      return token().then(function (s) { return call('/rest/v1/rpc/harbour_thanks_received', { method: 'POST', token: s.access_token, body: {} }); });
    },
    // ---- Wyrdos Bay moorings: Wyrd Workers who choose to be findable inside the Bay ----
    WYRD_COLS: 'owner_id,display_name,threshold,open_to,quest,hylo_url,updated_at',
    wyrdMine: function () {
      return token().then(function (s) { return call('/rest/v1/wyrd_moorings?select=' + RB.WYRD_COLS + ',hidden&owner_id=eq.' + s.user_id, { token: s.access_token }); })
        .then(function (rows) { return rows && rows[0] ? rows[0] : null; });
    },
    wyrdSave: function (card) {
      return token().then(function (s) {
        var body = { owner_id: s.user_id, display_name: card.display_name, threshold: card.threshold, open_to: card.open_to || 'either', quest: card.quest || null, hylo_url: card.hylo_url || null };
        return call('/rest/v1/wyrd_moorings?on_conflict=owner_id', { method: 'POST', token: s.access_token, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: body });
      });
    },
    wyrdLeave: function () {
      return token().then(function (s) { return call('/rest/v1/wyrd_moorings?owner_id=eq.' + s.user_id, { method: 'DELETE', token: s.access_token }); });
    },
    wyrdList: function () {
      return call('/rest/v1/wyrd_moorings?select=' + RB.WYRD_COLS + '&order=updated_at.desc&limit=300');
    },
    // Bottles and lanterns: no account, no name. Each goes through one narrow function on the server.
    wyrdBottleCast: function (q) { return call('/rest/v1/rpc/wyrd_bottle_cast', { method: 'POST', body: { q: String(q || '').slice(0, 160) } }); },
    wyrdBottleConcern: function (id) { return call('/rest/v1/rpc/wyrd_bottle_concern', { method: 'POST', body: { b: id } }); },
    wyrdLanternLight: function (t) { return call('/rest/v1/rpc/wyrd_lantern_light', { method: 'POST', body: { t: t } }); },
    wyrdLanternsLit: function (ts) { return call('/rest/v1/rpc/wyrd_lanterns_lit', { method: 'POST', body: { ts: ts } }); },
    wyrdReport: function (ownerId, reason) {
      return call('/rest/v1/wyrd_reports', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: { owner_id: ownerId, reason: String(reason || '').slice(0, 500) || null } });
    },
    // ---- Moments from ReBe: kept here only when the collaborator tapped "Keep in Your Boat" in ReBe ----
    // Words and dates (never precise places), visible only to their owner. For an eco-selfie or eco-WeBe the
    // collaborator may have chosen to bring the picture too; it lives in a private folder only they can reach,
    // and is shown here through a short-lived signed link.
    // A Moon page added straight on the River: the collaborator's own picture of their paper page from
    // Making with Moon, made smaller on their device (JPEG, at most 1800px), kept in their private Boat
    // folder and listed with their moments from ReBe. Only when they choose a picture and tap to keep it.
    addMoonPage: function (file, when, words) {
      return token().then(function (s) {
        return new Promise(function (ok, no) {
          var img = new Image(), url = window.URL.createObjectURL(file);
          img.onload = function () {
            var k = Math.min(1, 1800 / Math.max(img.width, img.height)), c = document.createElement('canvas');
            c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
            var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
            window.URL.revokeObjectURL(url);
            c.toBlob(function (b) { if (b) { ok(b); } else { no(new Error('That picture couldn’t be read. Please try another.')); } }, 'image/jpeg', 0.85);
          };
          img.onerror = function () { window.URL.revokeObjectURL(url); no(new Error('That picture couldn’t be read. Please try a JPEG or PNG.')); };
          img.src = url;
        }).then(function (blob) {
          var path = s.user_id + '/moon-page-' + Date.now() + '.jpg';
          return fetch(URL + '/storage/v1/object/boat-pictures/' + path, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'image/jpeg' }, body: blob })
            .then(function (r) { if (!r.ok) { throw new Error('The picture couldn’t reach your Boat just now. Please try again.'); } return path; });
        }).then(function (path) {
          var day = when || new Date().toISOString().slice(0, 10);
          return call('/rest/v1/rebe_moments', { method: 'POST', token: s.access_token, headers: { Prefer: 'return=minimal' },
            body: { kind: 'moon', title: 'Your Moon page', note: words ? String(words).trim().slice(0, 500) : null, happened_at: day + 'T12:00:00Z', picture_path: path } })
            .catch(function (e) { return call('/storage/v1/object/boat-pictures', { method: 'DELETE', token: s.access_token, body: { prefixes: [path] } }).catch(function () {}).then(function () { throw e; }); });
        });
      });
    },
    rebeMoments: function () {
      var cols = 'id,kind,title,note,being_slug,place,happened_at';
      return token().then(function (s) {
        return call('/rest/v1/rebe_moments?select=' + cols + ',picture_path&order=happened_at.desc&limit=200', { token: s.access_token })
          .catch(function () { return call('/rest/v1/rebe_moments?select=' + cols + '&order=happened_at.desc&limit=200', { token: s.access_token }); })
          .then(function (rows) {
            rows = rows || [];
            var paths = rows.map(function (r) { return r.picture_path; }).filter(Boolean);
            if (!paths.length) { return rows; }
            return call('/storage/v1/object/sign/boat-pictures', { method: 'POST', token: s.access_token, body: { expiresIn: 3600, paths: paths } })
              .then(function (signed) {
                var byPath = {};
                (signed || []).forEach(function (x) { if (x && x.path && x.signedURL) { byPath[x.path] = URL + '/storage/v1' + x.signedURL; } });
                rows.forEach(function (r) { if (r.picture_path && byPath[r.picture_path]) { r.picture_url = byPath[r.picture_path]; } });
                return rows;
              }, function () { return rows; });
          });
      });
    },
    rebeLetGo: function (id, picturePath) {
      return token().then(function (s) {
        var gone = picturePath ? call('/storage/v1/object/boat-pictures', { method: 'DELETE', token: s.access_token, body: { prefixes: [picturePath] } }).catch(function () {}) : Promise.resolve();
        return gone.then(function () { return call('/rest/v1/rebe_moments?id=eq.' + encodeURIComponent(id), { method: 'DELETE', token: s.access_token }); });
      });
    },
    signOut: function () {
      var s = load(SKEY);
      store(SKEY, null);
      if (s) { return call('/auth/v1/logout', { method: 'POST', token: s.access_token }).catch(function () {}); }
      return Promise.resolve();
    },
    deleteAccount: function () {
      return token().then(function (s) {
        // First any pictures brought into Your Boat from ReBe, so nothing of theirs stays behind.
        var pics = call('/rest/v1/rebe_moments?select=picture_path&picture_path=not.is.null', { token: s.access_token })
          .then(function (rows) {
            var paths = (rows || []).map(function (r) { return r.picture_path; }).filter(Boolean);
            return paths.length ? call('/storage/v1/object/boat-pictures', { method: 'DELETE', token: s.access_token, body: { prefixes: paths } }) : null;
          })
          .catch(function () {});
        return pics.then(function () { return call('/rest/v1/rpc/delete_own_account', { method: 'POST', token: s.access_token, body: {} }); });
      })
        .then(function () { store(SKEY, null); });
    }
  };
  window.RiverBoat = RB;

  // Your Boat's wake: which waters of the River you have visited, one mark per water per day,
  // so "Launch your Boat" can sail them with you. It is kept only inside your Boat (on this
  // device, or with your IRB account if you chose that), and never sent anywhere else.
  // You can pause or clear it on the Boat page.
  var WATERS = { '/source': 'Source', '/springs': 'Springs', '/streams': 'Streams', '/tributaries': 'Tributaries',
    '/eddies': 'Eddies', '/lakes': 'Lakes', '/islands': 'Islands of coherence', '/waterfall': 'Waterfall',
    '/local-currents': 'Local currents', '/channels': 'Channels', '/estuary': 'Estuary', '/confluences': 'Confluences',
    '/capital-journey': 'Confluences', '/ocean': 'Ocean', '/groundwater': 'Groundwater', '/well': 'The Well',
    '/moon': 'Moon', '/lunar-journal': 'Moon', '/riparian': 'The Riparian', '/delta': 'The Delta', '/canyon': 'The Canyon', '/watershed': 'The Watershed', '/driftline': 'The Driftline', '/retting-pond': 'The Retting Pond', '/oxbow': 'The Oxbow', '/newcomer': 'Meeting the Newcomer', '/radio': 'The ‘I don’t know’ Radio Show', '/swimming-hole': 'The Swimming Hole', '/wooville': 'Wooville', '/harbour': 'The Harbour' };
  function markWake() {
    var path = (location.pathname || '').replace(/\/index\.html$/, '').replace(/\.html$/, '').replace(/\/+$/, '') || '/';
    var w = WATERS[path]; if (!w) { return; }
    var b = load(BKEY); if (!b || b.v !== 1 || b.wakeOff) { return; }
    var d = new Date(), day = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    var id = w + '|' + day;
    b.wake = Array.isArray(b.wake) ? b.wake : [];
    if (b.wake.some(function (x) { return x && x.id === id; })) { return; }
    b.wake.push({ id: id, w: w, at: day });
    if (b.wake.length > 400) { b.wake = b.wake.slice(-400); }
    b.dirty = true; store(BKEY, b); RB.touched();
  }
  try { markWake(); } catch (e) {}

  // Your Boat's logbook: the films, talks, articles and offerings you open from the River, so you
  // can find them again and "Launch your Boat" can remember them with you. Only the title, the
  // link, the kind of thing it is and the water it came from are kept, inside your Boat. Nothing
  // about what you do on other websites is ever seen. Pausing your wake pauses the logbook too.
  function waterHere() {
    var path = (location.pathname || '').replace(/\/index\.html$/, '').replace(/\.html$/, '').replace(/\/+$/, '') || '/';
    return WATERS[path] || '';
  }
  function textOf(el, n) { return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, n) : ''; }
  function logClick(ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null; if (!a) { return; }
    if (a.closest('nav, header, footer, .vmenu, .gbubble')) { return; }
    var href = a.href || ''; if (!/^https?:\/\//i.test(href)) { return; }
    var u; try { u = new window.URL(href); } catch (e) { return; }
    if (u.host === location.host) { return; }
    var b = load(BKEY); if (!b || b.v !== 1 || b.wakeOff) { return; }
    var card = a.closest('article, section, li') || a.parentNode;
    var head = card ? card.querySelector('h3, h2, h4') : null;
    var title = textOf(head, 140) || textOf(a, 140) || u.host;
    var kindEl = card ? card.querySelector('.k, [style*="uppercase"]') : null;
    var kind = textOf(kindEl, 60);
    var d = new Date(), day = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    var id = 'l' + (u.host + u.pathname + u.search).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 100);
    b.log = Array.isArray(b.log) ? b.log : [];
    var had = null; b.log = b.log.filter(function (x) { if (x && x.id === id) { had = x; return false; } return true; });
    b.log.push({ id: id, t: title, h: href.slice(0, 400), k: kind, w: waterHere(), at: day, n: (had && had.n ? had.n : 0) + 1, first: had && had.first ? had.first : day });
    if (b.log.length > 300) { b.log = b.log.slice(-300); }
    b.dirty = true; store(BKEY, b); RB.touched();
  }
  try { document.addEventListener('click', logClick, true); document.addEventListener('auxclick', logClick, true); } catch (e) {}

  // Back from Hylo: exchange the one-time token for a session, then tidy the address.
  (function () {
    var h = (location.hash || '').replace(/^#/, ''); if (!/(^|&)(token_hash|hylo_error)=/.test(h)) { return; }
    var q = {}; h.split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) { q[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); } });
    var clean = function () { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} };
    if (q.hylo_error) { try { sessionStorage.setItem('rr.hylo.msg', q.hylo_error); } catch (e) {} clean(); return; }
    // From ReBe (river-pass): the same one-time token, and the place on the page to return to (at=).
    var fromRebe = q.from === 'rebe', at = (q.at || '').replace(/[^A-Za-z0-9_-]/g, '');
    var again = function () { location.reload(); };
    if (fromRebe && at) { try { history.replaceState(null, '', location.pathname + location.search + '#' + at); } catch (e) {} } else { clean(); }
    call('/auth/v1/verify', { method: 'POST', body: { type: 'magiclink', token_hash: q.token_hash } })
      .then(function (r) {
        if (!r || !r.access_token) { throw new Error('no session'); }
        var was = load(SKEY);
        // Coming from ReBe as someone else than the Boat here: this device's Boat stays with the old account.
        if (fromRebe && was && was.user_id && r.user && r.user.id !== was.user_id) { store(BKEY, null); }
        keep(r); if (fromRebe) { RB.sync().then(again, again); } else { location.reload(); }
      },
        function () { if (fromRebe) { return; } try { sessionStorage.setItem('rr.hylo.msg', 'Signing in with Hylo didn’t finish. Please try again, or use your email.'); } catch (e) {} location.reload(); });
  })();
})();
