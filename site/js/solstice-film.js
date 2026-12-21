/*
 * The Solstice, seen from Moon: the film itself, with Raven's voice (Joe) and the music.
 * Used by /solstice-film (a page of its own) and, on the day of the December 2026 Solstice, as the River's welcome
 * for someone arriving plainly (js/solstice.js decides when). A wide film on wide screens and a tall one on phones,
 * sized for the web; captions of Raven's words can be turned on in the player. Nothing plays until someone
 * chooses to play it, and nothing about who watches is kept or sent.
 */
(function () {
  var FILES = {
    wide: { src: '/assets/film/solstice-wide.mp4', poster: '/assets/film/solstice-wide.jpg', w: 1280, h: 720 },
    tall: { src: '/assets/film/solstice-tall.mp4', poster: '/assets/film/solstice-tall.jpg', w: 720, h: 900 }
  };
  var CAPTIONS = '/assets/film/solstice-captions.vtt';

  function css() {
    if (document.getElementById('rrf-css')) return;
    var s = document.createElement('style');
    s.id = 'rrf-css';
    s.textContent =
      '.rrf{position:fixed;inset:0;z-index:2100;background:#060A1C;color:#FBF7EF;font-family:Jost,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:56px 16px 16px;box-sizing:border-box;opacity:0;transition:opacity .9s ease}' +
      '.rrf.on{opacity:1}.rrf.page{position:relative;min-height:100vh;min-height:100dvh}' +
      '.rrf-stage{position:relative;width:100%;flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center}' +
      '.rrf video{max-width:100%;max-height:calc(100vh - 236px);max-height:calc(100dvh - 236px);width:auto;height:auto;border-radius:14px 18px 12px 16px;box-shadow:0 0 0 1px rgba(246,231,184,.25),0 0 60px rgba(157,180,255,.18);background:#060A1C}' +
      '.rrf-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-family:"Averia Serif Libre",Georgia,serif;font-weight:700;font-size:20px;color:#2F2B28;background:#F2D3BC;border:1.5px solid #2F2B28;border-radius:16px 20px 14px 18px;min-height:56px;padding:12px 22px;cursor:pointer;box-shadow:0 10px 40px rgba(0,0,0,.5)}' +
      '.rrf-play:focus-visible,.rrf-go:focus-visible,.rrf-close:focus-visible{outline:3px solid #F6E7B8;outline-offset:3px}' +
      '.rrf-close{position:absolute;top:8px;right:10px;font-family:Jost,sans-serif;font-size:16px;color:#FBF7EF;background:rgba(251,247,239,.08);border:1px solid rgba(251,247,239,.5);border-radius:12px 16px 12px 14px;min-height:44px;padding:8px 16px;cursor:pointer}' +
      '.rrf-title{position:absolute;top:14px;left:16px;right:150px;margin:0;font-family:"Averia Serif Libre",Georgia,serif;font-size:17px;line-height:1.25;color:#F6E7B8}.rrf.page .rrf-title{right:16px}' +
      '@media (max-width:420px){.rrf-title{font-size:15px;top:10px}}' +
      '.rrf-foot{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center;padding-top:14px}' +
      '.rrf-go{font-family:"Averia Serif Libre",Georgia,serif;font-weight:700;font-size:17px;color:#2F2B28;background:#F2D3BC;border:1.5px solid #2F2B28;border-radius:14px 18px 12px 16px;padding:10px 18px;min-height:48px;display:inline-flex;align-items:center;text-decoration:none;cursor:pointer}' +
      '.rrf-go.soft{background:#CFE1E4}' +
      '.rrf-note{width:100%;text-align:center;font-size:13px;color:rgba(251,247,239,.72);margin:6px 0 0}' +
      '.rrf-note a{color:#F6E7B8}' +
      '@media (prefers-reduced-motion:reduce){.rrf{transition:none}}';
    document.head.appendChild(s);
  }

  function pick() {
    var w = window.innerWidth || 1, h = window.innerHeight || 1;
    return h > w * 1.1 ? FILES.tall : FILES.wide;
  }

  /** Opens the film: as the whole page (`page`), or over the River as today's welcome. */
  function open(opts) {
    opts = opts || {};
    css();
    var f = pick();
    var el = document.createElement('div');
    el.className = 'rrf' + (opts.page ? ' page' : '');
    if (!opts.page) { el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); }
    el.setAttribute('aria-label', 'The Solstice, seen from Moon: a short film');
    el.innerHTML =
      '<p class="rrf-title">The Solstice, seen from Moon</p>' +
      (opts.page ? '' : '<button class="rrf-close" type="button">Into the River ✕</button>') +
      '<div class="rrf-stage">' +
      '<video controls playsinline preload="metadata" width="' + f.w + '" height="' + f.h + '" poster="' + f.poster + '">' +
      '<source src="' + f.src + '" type="video/mp4">' +
      '<track kind="captions" srclang="en" label="English" src="' + CAPTIONS + '">' +
      '</video>' +
      '<button class="rrf-play" type="button">▶ Play, with sound</button>' +
      '</div>' +
      '<div class="rrf-foot">' +
      '<a class="rrf-go" href="/becoming-quest">Join the Becoming Quest</a>' +
      (opts.page ? '<a class="rrf-go soft" href="/flow">Wander the River</a>' : '<button class="rrf-go soft" type="button" data-close>Wander the River</button>') +
      '<p class="rrf-note">3½ minutes. Earth from NASA’s Blue Marble and Black Marble. Captions are in the player’s menu. ' +
      (opts.page ? 'Or <a href="/solstice">watch the moment unfold live</a>.' : '') + '</p>' +
      '</div>';
    if (opts.page) (opts.into || document.body).appendChild(el); else document.body.appendChild(el);
    var video = el.querySelector('video'), play = el.querySelector('.rrf-play');
    function hidePlay() { if (play) { play.remove(); play = null; } }
    play.addEventListener('click', function () {
      hidePlay();
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
      video.focus();
    });
    video.addEventListener('play', hidePlay);
    var lastFocus = document.activeElement;
    function close() {
      video.pause();
      el.classList.remove('on');
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
      setTimeout(function () { el.remove(); if (lastFocus && lastFocus.focus) lastFocus.focus(); }, 500);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    if (!opts.page) {
      document.documentElement.style.overflow = 'hidden';
      document.addEventListener('keydown', onKey);
      [].forEach.call(el.querySelectorAll('.rrf-close,[data-close]'), function (b) { b.addEventListener('click', close); });
    }
    requestAnimationFrame(function () { el.classList.add('on'); play.focus({ preventScroll: true }); });
    return { close: close };
  }

  window.RRSolsticeFilm = { open: open };
})();
