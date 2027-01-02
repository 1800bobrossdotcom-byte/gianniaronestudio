/* The video page's monitor and timeline. Every piece is one clip, laid end to end from oldest to newest,
   as wide as it is long. The monitor cuts through them once; drag, tap or arrow through them yourself.
   Stills hold 0.9 s, under one and a half changes a second. It doesn't start by itself for reduced motion
   or data saver, and it stops when the page is out of sight or you take the playhead. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var TRACKS = ['reels', 'spots', 'entertainment', 'music', 'art'];
  var NAMES = { reels: 'Reels', spots: 'Spots', entertainment: 'Ent.', music: 'Music', art: 'Art' };
  var REEL = 1071685172, STILL = 900, LOOP = 6000;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var saver = navigator.connection && navigator.connection.saveData;
  // The three music videos that live on this site: the monitor plays real footage for these.
  var FILMS = [
    { id: 'tourn', title: 'Tourn', date: '2026-09-25', duration: 161 },
    { id: 'beyond-measure', title: 'Beyond Measure', date: '2026-09-25', duration: 185 },
    { id: 'semina', title: 'Semina', date: '2026-09-26', duration: 286 }
  ].map(function (f) { f.film = true; f.category = 'music'; f.url = '/video/' + f.id + '/'; f.thumb = f.url + 'poster.jpg'; return f; });

  var clips, total = 0, at = -1, playing = false, started = 0, left = 0, raf = 0, token = 0, seen = true, run = 0;
  var img = $('mon-img'), vid = $('mon-vid'), screen = $('mon'), open = $('mon-open'), lanes = $('tl-lanes'), head = $('tl-head'), btn = $('tl-play');

  function loop(v, id) {
    if (v.dataset.id === id) return;
    v.dataset.id = id; v.innerHTML = '';
    [['mp4', 'video/mp4'], ['webm', 'video/webm']].forEach(function (t) {
      var s = document.createElement('source'); s.src = '/video/loops/' + id + '.' + t[0]; s.type = t[1]; v.appendChild(s);
    });
    v.load();
  }
  function go(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function label(c) { return (GA.CAT_LABEL[c.category] || c.category) + ' · ' + c.date.slice(0, 4) + ' · ' + GA.fmtDur(c.duration); }
  function hold(c) { return c.film ? LOOP : STILL; }
  function place(t) { head.style.transform = 'translateX(' + (t / total * lanes.clientWidth) + 'px)'; }

  function show(i, t) {
    var c = clips[i]; at = i;
    clips.forEach(function (o, n) { o.node.classList.toggle('on', n === i); });
    $('mon-title').textContent = c.title; $('mon-meta').textContent = label(c);
    [screen, open].forEach(function (a) {
      a.href = c.url;
      if (c.film || c.embeddable) { a.removeAttribute('target'); a.removeAttribute('rel'); } else { a.target = '_blank'; a.rel = 'noopener'; }
    });
    open.textContent = c.film ? 'Full film →' : c.embeddable ? '▶ Play' : 'Vimeo ↗';
    screen.setAttribute('aria-label', (c.film ? 'Watch ' : c.embeddable ? 'Play ' : 'Watch on Vimeo: ') + c.title);
    lanes.setAttribute('aria-valuenow', i + 1);
    lanes.setAttribute('aria-valuetext', c.title + ', ' + label(c));
    img.src = c.thumb || c.remoteThumb; img.alt = c.film ? 'Still from ' + c.title + ' by Gianni Arone' : c.alt || c.title;
    if (c.film && !calm.matches) { loop(vid, c.id); vid.currentTime = 0; vid.hidden = false; go(vid); }
    else { vid.hidden = true; vid.pause(); }
    place(t == null ? c.start : t);
  }
  // Cut only to a picture that has arrived, so a slow connection slows the edit instead of showing black.
  function ready(c) {
    return new Promise(function (done) { var n = new Image(); n.onload = n.onerror = done; n.src = c.thumb || c.remoteThumb; setTimeout(done, 4000); });
  }
  function tick(now) {
    if (!playing) return;
    var c = clips[at], k = Math.min(1, (now - started) / hold(c));
    place(c.start + c.duration * k);
    if (k < 1) { raf = requestAnimationFrame(tick); return; }
    if (++run >= clips.length) { stop(); return; }
    var n = (at + 1) % clips.length, mine = ++token;
    ready(clips[n]).then(function () {
      if (!playing || mine !== token) return;
      show(n); started = performance.now(); raf = requestAnimationFrame(tick);
      ready(clips[(n + 1) % clips.length]);
    });
  }
  function play() {
    if (playing) return;
    playing = true; btn.textContent = 'Pause'; token++;
    started = performance.now() - left; left = 0;
    if (clips[at].film && !calm.matches) { vid.hidden = false; go(vid); }
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }
  function halt() { left = Math.min(performance.now() - started, hold(clips[at])); playing = false; token++; cancelAnimationFrame(raf); vid.pause(); }
  function stop() { if (playing) halt(); btn.textContent = 'Play'; }
  function take(i, t) { stop(); left = 0; run = 0; if (i !== at) show(i, t); else place(t == null ? clips[i].start : t); }
  function enter(e, c) { if (c.embeddable) { e.preventDefault(); stop(); GA.openVideo(c); } }

  function build(list) {
    clips = list.concat(FILMS).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    clips.forEach(function (c) { c.start = total; total += c.duration; });
    TRACKS.forEach(function (t) {
      var n = document.createElement('div'); n.textContent = NAMES[t]; $('tl-names').appendChild(n);
      var l = document.createElement('div'); l.className = 'tl-lane';
      clips.forEach(function (c) {
        if (c.category !== t) return;
        var d = c.node = document.createElement('div');
        d.className = 'tl-clip' + (c.film || c.embeddable ? '' : ' off');
        d.style.left = c.start / total * 100 + '%'; d.style.width = c.duration / total * 100 + '%';
        l.appendChild(d);
      });
      lanes.insertBefore(l, head);
    });
    lanes.setAttribute('aria-valuemax', clips.length);
    var h = Math.floor(total / 3600), m = Math.round(total % 3600 / 60);
    $('tl-sum').textContent = clips.length + ' pieces, ' + (h ? h + ' h ' : '') + m + ' min, end to end';
    window.addEventListener('resize', function () { years(); place(clips[at].start); });

    var x2i = function (e) {
      var r = lanes.getBoundingClientRect(), t = Math.max(0, Math.min(.9999, (e.clientX - r.left) / r.width)) * total;
      for (var i = clips.length - 1; i > 0 && clips[i].start > t; i--);
      take(i, t);
    };
    lanes.addEventListener('pointerdown', function (e) { if (e.button) return; lanes.setPointerCapture(e.pointerId); x2i(e); });
    lanes.addEventListener('pointermove', function (e) { if (lanes.hasPointerCapture(e.pointerId)) x2i(e); });
    lanes.addEventListener('keydown', function (e) {
      var n = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, PageUp: at + 10, PageDown: at - 10, Home: 0, End: clips.length - 1 }[e.key];
      if (e.key === 'Enter') { e.preventDefault(); open.click(); return; }
      if (e.key === ' ') { e.preventDefault(); btn.click(); return; }
      if (n == null) return;
      e.preventDefault(); take(Math.max(0, Math.min(clips.length - 1, n)));
    });
    btn.addEventListener('click', function () { if (playing) stop(); else { run = 0; play(); } });
    [screen, open].forEach(function (a) { a.addEventListener('click', function (e) { enter(e, clips[at]); }); });
    $('reel').addEventListener('click', function (e) { var r = list.find(function (v) { return v.id === REEL; }); if (r) enter(e, r); });

    $('tl').hidden = false; years(); // measured, so only once it is on screen
    // Open on the footage that moves, then wrap to the beginning.
    show(clips.findIndex(function (c) { return c.film; }));
    var auto = !calm.matches && !saver, was = false;
    if (auto) play();
    function sight(now) {
      if (now === seen) return; seen = now;
      if (!now) { was = playing; if (playing) halt(); } else if (was) { was = false; play(); }
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { sight(es[0].isIntersecting && !document.hidden); }, { threshold: .2 }).observe(screen);
    document.addEventListener('visibilitychange', function () { var r = screen.getBoundingClientRect(); sight(!document.hidden && r.bottom > 0 && r.top < innerHeight); });
    calm.addEventListener && calm.addEventListener('change', function () { if (calm.matches) { stop(); vid.hidden = true; } });
  }
  function years() {
    var box = $('tl-years'), last = '', edge = -99, w = box.clientWidth; box.innerHTML = '';
    clips.forEach(function (c) {
      var y = c.date.slice(0, 4), x = c.start / total * w; if (y === last) return; last = y;
      if (x - edge < 44 || w - x < 38) return; edge = x;
      var s = document.createElement('span'); s.textContent = y; s.style.left = x + 'px'; box.appendChild(s);
    });
  }

  // The film cards: one plays at a time, the one under the pointer, or on touch the one in view.
  (function () {
    var cards = [].slice.call(document.querySelectorAll('.film'));
    function on(c) {
      cards.forEach(function (o) { var v = o.querySelector('video'); if (o !== c) { v.pause(); v.hidden = true; } });
      if (!c || calm.matches || saver) return;
      var v = c.querySelector('video'); loop(v, c.dataset.film); v.hidden = false; go(v);
    }
    if (window.matchMedia('(hover: hover)').matches) cards.forEach(function (c) {
      c.addEventListener('mouseenter', function () { on(c); }); c.addEventListener('mouseleave', function () { on(null); });
      c.addEventListener('focus', function () { on(c); }); c.addEventListener('blur', function () { on(null); });
    });
    else if ('IntersectionObserver' in window) {
      var ratio = new Map(), io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { ratio.set(e.target, e.intersectionRatio); });
        var best = cards.filter(function (c) { return ratio.get(c) > .9; })[0]; on(best || null);
      }, { threshold: [0, .5, .91, 1] });
      cards.forEach(function (c) { io.observe(c); });
    }
  })();

  GA.loadVideos().then(function (d) { build(d.videos); }).catch(function (e) { console.error(e); });
})();
