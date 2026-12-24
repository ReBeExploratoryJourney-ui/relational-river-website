/* Offer to the River: a small form for suggestions, opened from any button with data-offer="<kind>".
   What you write goes to RR (kept for one year) and on to the Institute of Relational Being by email.
   Nothing else about you is kept: no IP address, no device identifier. */
(function () {
  'use strict';
  var COPY = {
    spring: ['Share a spring', 'What is it, who is offering it, and when does it close or begin?', 'Thank you. RR has passed your spring to the Institute of Relational Being, who will look at it soon.', true],
    group: ['Suggest a group', 'Which group or circle, and where do they gather?', 'Thank you. RR has passed this to the Institute of Relational Being.', true],
    current: ['Suggest a current', 'Which platform or network, and how does it help people find each other?', 'Thank you. RR has passed this to the Institute of Relational Being.', true],
    canal: ['Suggest a canal', 'Which guided path or teacher, and why might it belong in the Canal?', 'Thank you. RR has passed this to the Institute of Relational Being.', true],
    tributary: ['Suggest a tributary', 'Which film, talk or reading, and why does it help?', 'Thank you. RR has passed this to the Institute of Relational Being.', true],
    wellspring: ['Suggest a wellspring', 'Which organization, and what is their work?', 'Thank you. RR has passed this to the Institute of Relational Being.', true],
    entry: ['Shape your entry', 'Which entry, and what would you like changed or removed?', 'Thank you. The Institute of Relational Being will make the change, or write back if anything is unclear.', true],
    care: ['A question or concern', 'What does not sit right, or what would you like to know?', 'Thank you for telling RR. The Institute of Relational Being will read this carefully.', false],
    word: ['Suggest a River word', 'Which word lost you, or which one is missing?', 'Thank you. Plain words help everyone find their way in.', false],
    idea: ['Offer an idea to the River', 'What would you like to offer?', 'Thank you. RR has passed your idea to the Institute of Relational Being.', false],
    pour: ['You would like to pour in', 'What would you like to offer, or what are you hoping to find?', 'Thank you. The Institute of Relational Being will let you know when the Well opens.', false],
    story: ['What has the River meant to you?', 'A moment, a change, a question that stayed with you. Small things are welcome. Share only what you are comfortable sharing.', 'Thank you for telling RR. Your words have gone to the Institute of Relational Being, who read every one.', false],
    woo: ['Suggest a Woo', 'Who brings mystical or magical offerings to the world with care? Tell RR who they are, and why they belong in Wooville.', 'Thank you. RR has passed this to the Institute of Relational Being, who will take the ferry over and say hello.', true],
    pigeon: ['Send word by pigeon', 'What were you looking for, and what would you hope to find here?', 'The pigeon is away. The Institute of Relational Being will read your message, and may find a place on the River for what you were seeking.', true],
    bay: ['Leave it with the tide', 'What might pass the lantern? Tell the tide what it is, and why it belongs here.', 'The tide takes it. If it passes the lantern, it may wash up here one day.', true]
  };
  var MAIL = 'info@instituteofrelationalbeing.org';
  var box = null, opener = null, opened = 0, kind = 'idea';
  function css() {
    if (document.getElementById('offer-css')) { return; }
    var st = document.createElement('style'); st.id = 'offer-css';
    st.textContent = '#offer-veil{position:fixed;inset:0;z-index:900;background:rgba(10,14,34,.62);display:flex;align-items:flex-end;justify-content:center;padding:16px;box-sizing:border-box}' +
      '@media (min-width:640px){#offer-veil{align-items:center}}' +
      '#offer{width:min(520px,100%);max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;background:#F5EEE1;color:#2F2B28;border-radius:18px 24px 16px 22px;padding:26px 26px 20px;font-family:Jost,system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.5)}' +
      '#offer.bay{background:#14163A;color:#EFE6D2;border:1px solid rgba(232,199,122,.35)}' +
      '#offer h2{margin:0 0 6px;font-family:"Averia Serif Libre",Georgia,serif;font-weight:800;font-size:24px}' +
      '#offer label{display:block;font-size:15px;margin:12px 0 4px}' +
      '#offer .of-hint{font-weight:400;font-style:italic;opacity:.8}' +
      '#offer textarea,#offer input{font-family:Jost,system-ui,sans-serif;font-size:16px;width:100%;box-sizing:border-box;padding:11px 13px;border-radius:12px 16px 10px 14px;border:1.5px solid #8C8178;background:#FFFDF8;color:#2F2B28}' +
      '#offer.bay textarea,#offer.bay input{background:rgba(255,255,255,.06);color:#EFE6D2;border-color:rgba(239,230,210,.5)}' +
      '#offer textarea{min-height:120px;resize:vertical}' +
      '#offer .of-care{font-size:14px;line-height:1.5;margin:14px 0 10px;opacity:.85}' +
      '#offer .of-care a{color:inherit}' +
      '#offer .of-row{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin-top:8px}' +
      '#offer button{font-family:Jost,system-ui,sans-serif;font-size:16px;min-height:44px;cursor:pointer;border-radius:12px 16px 10px 14px}' +
      '#offer .of-send{background:#2F2B28;color:#F5EEE1;border:none;padding:10px 20px;font-weight:600}' +
      '#offer.bay .of-send{background:#E8C77A;color:#14163A}' +
      '#offer .of-soft{background:none;border:none;color:inherit;text-decoration:underline;padding:0 4px}' +
      '#offer .of-msg{font-size:15px;line-height:1.5;min-height:1.2em;margin:8px 0 0}' +
      '#offer .of-share{border:none;margin:14px 0 0;padding:0}#offer .of-share legend{font-size:15px;padding:0;margin-bottom:4px}#offer .of-share label{display:flex;gap:10px;align-items:center;margin:2px 0;min-height:40px}#offer .of-share input{width:20px;height:20px;margin:0;accent-color:#2E7F93}' +
      '#offer .of-trap{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}' +
      '#offer :focus-visible{outline:2px dashed #2E7F93;outline-offset:3px}#offer.bay :focus-visible{outline-color:#9FD3DC}';
    document.head.appendChild(st);
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function close() {
    if (!box) { return; }
    box.remove(); box = null; document.removeEventListener('keydown', onKey, true);
    if (opener && opener.isConnected) { try { opener.focus(); } catch (e) {} }
  }
  function onKey(e) {
    if (!box) { return; }
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') {
      var f = Array.prototype.filter.call(box.querySelectorAll('textarea,input,button,a[href]'), function (n) { return !n.closest('.of-trap') && !n.disabled; }); if (!f.length) { return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  function open(k, from) {
    css(); close(); kind = COPY[k] ? k : 'idea'; opener = from || document.activeElement; opened = Date.now();
    var c = COPY[kind];
    box = document.createElement('div'); box.id = 'offer-veil';
    box.innerHTML = '<div id="offer" class="' + (kind === 'bay' ? 'bay' : '') + '" role="dialog" aria-modal="true" aria-labelledby="offer-h">' +
      '<h2 id="offer-h">' + esc(c[0]) + '</h2>' +
      '<form novalidate>' +
      '<label for="offer-text">' + esc(c[1]) + '</label><textarea id="offer-text" maxlength="2000" required></textarea>' +
      (c[3] ? '<label for="offer-link">A link <span class="of-hint">(if there is one)</span></label><input id="offer-link" type="url" inputmode="url" maxlength="400" autocomplete="off" placeholder="https://">' : '') +
      (kind === 'story' ? '<fieldset class="of-share"><legend>May IRB share your words?</legend>' +
        '<label><input type="radio" name="of-share" value="private" checked> No, they are just for IRB to read</label>' +
        '<label><input type="radio" name="of-share" value="anon"> Yes, without my name</label>' +
        '<label><input type="radio" name="of-share" value="named"> Yes, with my name</label>' +
        '<p class="of-hint" style="margin:6px 0 0">For example on the River, or when IRB asks for funding to keep the River flowing. You can change your mind at any time by writing to ' + MAIL + '.</p></fieldset>' : '') +
      '<label for="offer-name">Your name <span class="of-hint">(optional)</span></label><input id="offer-name" maxlength="80" autocomplete="name">' +
      '<label for="offer-contact">Your email <span class="of-hint">(optional, only if you would like a reply)</span></label><input id="offer-contact" type="email" maxlength="200" autocomplete="email">' +
      '<div class="of-trap" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<p class="of-care">RR passes this to the Institute of Relational Being by email. Your email is used only to reply, and offerings are kept for one year. <a href="/privacy">How RR cares for your information</a></p>' +
      '<div class="of-row"><button type="submit" class="of-send">' + (kind === 'bay' ? 'Give it to the tide' : 'Send to the River') + '</button><button type="button" class="of-soft of-cancel">Not now</button></div>' +
      '<p class="of-msg" role="status" aria-live="polite"></p></form></div>';
    document.body.appendChild(box);
    box.addEventListener('mousedown', function (e) { if (e.target === box) { close(); } });
    box.querySelector('.of-cancel').addEventListener('click', close);
    box.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); send(); });
    document.addEventListener('keydown', onKey, true);
    setTimeout(function () { var t = box && box.querySelector('#offer-text'); if (t) { t.focus(); } }, 30);
  }
  function val(id) { var el = box.querySelector(id); return el ? el.value.trim() : ''; }
  function send() {
    var msg = box.querySelector('.of-msg'), btn = box.querySelector('.of-send');
    var text = val('#offer-text'), link = val('#offer-link'), name = val('#offer-name'), contact = val('#offer-contact');
    if (text.length < 3) { msg.textContent = 'Write a few words first.'; box.querySelector('#offer-text').focus(); return; }
    if (contact && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) { msg.textContent = 'That email does not look quite right. You can also leave it empty.'; box.querySelector('#offer-contact').focus(); return; }
    var sh = box.querySelector('input[name=of-share]:checked'), share = sh ? sh.value : '';
    if (share === 'named' && !name) { msg.textContent = 'Add the name you would like shown, or choose to share without your name.'; box.querySelector('#offer-name').focus(); return; }
    btn.disabled = true; msg.textContent = 'Sending…';
    var body = { kind: kind, share: share, page: (location.pathname + location.hash).slice(0, 80), text: text, link: link, name: name, contact: contact, website: box.querySelector('input[name=website]').value, dwell: Date.now() - opened };
    fetch('/api/suggest', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) { throw new Error(String(r.status)); } return r.json(); })
      .then(function () {
        var form = box.querySelector('form');
        form.innerHTML = '<p class="of-msg" role="status" style="font-size:17px">' + esc(COPY[kind][2]) + '</p><div class="of-row"><button type="button" class="of-send of-done">' + (kind === 'bay' ? 'Back to the Bay' : 'Close') + '</button></div>';
        form.querySelector('.of-done').addEventListener('click', close); form.querySelector('.of-done').focus();
      })
      .catch(function () {
        btn.disabled = false;
        var sub = encodeURIComponent('Offered to the River: ' + COPY[kind][0]);
        var mb = encodeURIComponent(text + (link ? '\n\nLink: ' + link : '') + (name ? '\n\nFrom: ' + name : '') + '\n\n(from ' + location.pathname + ')');
        msg.innerHTML = 'RR could not send this just now. You can <a href="mailto:' + MAIL + '?subject=' + sub + '&body=' + mb + '">send it by email instead</a>, or try again in a little while.';
      });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-offer]');
    if (b) { e.preventDefault(); open(b.getAttribute('data-offer'), b); }
  });
  window.RiverOffer = { open: open };
})();
