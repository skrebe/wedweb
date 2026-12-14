// Rupert, — countdown, header mark docking, collage drift, LT menu.
(function () {
  document.querySelectorAll('[data-deadline]').forEach(function (el) {
    el.textContent = Math.max(0, Math.ceil((new Date(el.getAttribute('data-deadline')) - new Date()) / 864e5));
  });

  // Home: the small header "Rupert," shows once the big one has scrolled away.
  var big = document.querySelector('.big');
  var hmark = document.querySelector('header a.mark');
  if (big && hmark && 'IntersectionObserver' in window) {
    hmark.style.transition = 'opacity .6s ease';
    new IntersectionObserver(function (e) {
      var gone = !e[0].isIntersecting;
      hmark.style.visibility = 'visible'; hmark.style.opacity = gone ? 1 : 0;
    }, { rootMargin: '-80px 0px 0px 0px' }).observe(big);
  }

  // Collage pieces drift at their own speeds; a comma follows the pointer over the collage.
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pieces = [].slice.call(document.querySelectorAll('[data-speed]'));
  if (!still && pieces.length) {
    var tick = false;
    function drift() {
      tick = false;
      var vh = innerHeight;
      pieces.forEach(function (p) {
        var r = p.parentNode.getBoundingClientRect();
        if (r.bottom < -400 || r.top > vh + 400) return;
        var off = (r.top + r.height / 2 - vh / 2) * parseFloat(p.getAttribute('data-speed'));
        p.style.setProperty('--y', off.toFixed(1) + 'px');
      });
    }
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(drift); } }, { passive: true });
    drift();

    document.querySelectorAll('.collage').forEach(function (c) {
      var f = document.createElement('div');
      f.className = 'c c-scrib'; f.setAttribute('aria-hidden', 'true'); f.textContent = ',';
      f.style.cssText = 'font-size:160px;z-index:5;opacity:0;transition:opacity .4s ease;left:0;top:0';
      c.appendChild(f);
      var tx = 0, ty = 0, x = 0, y = 0, raf = 0;
      function follow() {
        x += (tx - x) * .12; y += (ty - y) * .12;
        f.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + ((tx - x) * .4).toFixed(1) + 'deg)';
        raf = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(follow) : 0;
      }
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(); tx = e.clientX - r.left - 30; ty = e.clientY - r.top - 60;
        f.style.opacity = 1; if (!raf) raf = requestAnimationFrame(follow);
      });
      c.addEventListener('pointerleave', function () { f.style.opacity = 0; });
    });
  }

  // Phone menu button (header nav opens as a full-screen list).
  var head = document.querySelector('header');
  if (head && document.body.dataset.menu) {
    var mb = document.createElement('button');
    mb.className = 'menu-btn'; mb.type = 'button'; mb.textContent = document.body.dataset.menu;
    mb.setAttribute('aria-expanded', 'false');
    mb.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      mb.setAttribute('aria-expanded', open); mb.textContent = open ? (document.documentElement.lang === 'lt' ? 'Uždaryti' : 'Close') : document.body.dataset.menu;
    });
    head.appendChild(mb);
  }

})();

// Video: load the Vimeo player only when someone presses play (no third-party load before that)
document.querySelectorAll('.vid-play[data-vimeo]').forEach(function (b) {
  b.addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://player.vimeo.com/video/' + b.dataset.vimeo + '?autoplay=1&dnt=1&title=0&byline=0&portrait=0';
    f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.title = b.getAttribute('aria-label');
    var d = document.createElement('div'); d.className = 'vid-play'; d.style.aspectRatio = b.style.aspectRatio; d.appendChild(f); b.replaceWith(d);
  }, { once: true });
});

// search filters (Visi / All shows every result)
document.querySelectorAll('[data-filter]').forEach(function (chip, _, all) {
  chip.addEventListener('click', function (ev) {
    ev.preventDefault();
    var f = chip.getAttribute('data-filter'), shown = 0;
    all.forEach(function (c) {
      var on = c === chip;
      c.style.textDecoration = on ? 'underline' : 'none';
      c.style.textUnderlineOffset = on ? '6px' : '';
      c.style.color = on ? '' : '#6B6660';
      if (on) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current');
    });
    document.querySelectorAll('.row[data-cat]').forEach(function (r) {
      var hit = !f || r.getAttribute('data-cat') === f;
      r.classList.toggle('filtered-out', !hit);
      if (hit) shown++;
    });
    var empty = document.querySelector('[data-empty]');
    if (empty) empty.hidden = shown > 0;
  });
});

// Events tabs (Current / Upcoming / Past): events.html#past shows only that group; no hash shows everything.
(function () {
  var tabs = [].slice.call(document.querySelectorAll('a[data-when]:not(.row)'));
  var items = [].slice.call(document.querySelectorAll('.row[data-when], p[data-when]'));
  var empty = document.querySelector('[data-when-empty]');
  if (!tabs.length || !items.length) return;
  function show() {
    var w = location.hash.slice(1), any = false;
    if (['current', 'upcoming', 'past'].indexOf(w) < 0) w = '';
    items.forEach(function (el) {
      var on = !w || el.getAttribute('data-when') === w;
      if (el.classList.contains('row')) el.classList.toggle('filtered-out', !on); else el.hidden = !on;
      if (on && el.classList.contains('row')) any = true;
    });
    if (empty) empty.hidden = !w || any;
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-when') === w;
      t.style.color = on ? '#141210' : '#6B6660';
      t.style.textDecoration = on ? 'underline' : '';
      t.style.textUnderlineOffset = '5px';
      if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
  }
  addEventListener('hashchange', show); show();
})();

// Easter egg: on about one Lithuanian page in four, one comma in the body text turns into a small black cat when tapped.
// Which page and which comma follow from the file name, so a found cat is still there next time, on any host.
(function () {
  if (document.documentElement.lang !== 'lt') return;
  var file = location.pathname.split('/').pop() || 'index.html', h = 2166136261;
  for (var i = 0; i < file.length; i++) { h ^= file.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  if (h % 4) return;
  var spots = [];
  document.querySelectorAll('.root p').forEach(function (p) {
    if (p.closest('header, footer, nav, a, .c, .collage')) return;
    var w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (n.parentNode.closest('a, button')) continue;
      var re = /,(?=\s)/g, m;
      while ((m = re.exec(n.data))) spots.push([n, m.index]);
    }
  });
  if (!spots.length) return;
  var pick = spots[(h >>> 8) % spots.length], node = pick[0].splitText(pick[1]);
  node.splitText(1);
  var kc = document.createElement('span');
  kc.className = 'kc';
  kc.innerHTML = '<span class="kc-t">,</span><svg viewBox="0 0 20 26" aria-hidden="true" focusable="false"><g fill="#141210">' +
    '<path class="kc-tail" d="M13 24.4c4.6.4 6.6-2.6 5.8-5.9-.4-1.6-1.9-2.2-2.7-1.2" fill="none" stroke="#141210" stroke-width="1.7" stroke-linecap="round"/>' +
    '<path d="M6.2 12.4C3.6 14.4 3 18.4 3.4 21.4c.3 2.5 1.1 3.6 2.1 3.6h7c1 0 1.8-1.1 2.1-3.6.4-3-.2-7-2.8-9z"/>' +
    '<ellipse cx="9" cy="9.6" rx="4.7" ry="4.2"/><path d="M4.6 8.4 4.8 2.4l3.6 3.2zM13.4 8.4l-.2-6-3.6 3.2z"/></g>' +
    '<g class="kc-eyes" fill="#E9D86A"><ellipse cx="7.2" cy="9.7" rx=".8" ry="1.05"/><ellipse cx="10.8" cy="9.7" rx=".8" ry="1.05"/></g></svg>';
  node.replaceWith(kc);
  kc.addEventListener('click', function () { kc.classList.toggle('on'); });
})();

// Alternative education: on phones each bio folds to a few lines with a Read more toggle (desktop hides the button).
// A bio opens by itself when its name is picked in the roll call (#p-…).
(function () {
  var bios = document.querySelectorAll('.aep-bio');
  if (!bios.length) return;
  var lt = document.documentElement.lang === 'lt';
  var more = lt ? 'Skaityti daugiau' : 'Read more', less = lt ? 'Suskleisti' : 'Show less';
  [].forEach.call(bios, function (bio, i) {
    var person = bio.closest('.aep-person');
    bio.id = bio.id || 'aep-bio-' + i;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'aep-more'; b.textContent = more;
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', bio.id);
    b.addEventListener('click', function () {
      var open = person.classList.toggle('open');
      b.textContent = open ? less : more; b.setAttribute('aria-expanded', String(open));
      if (!open && person.getBoundingClientRect().top < 0) person.scrollIntoView();
    });
    bio.after(b);
  });
  function openTarget() {
    var t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    var b = t && t.classList.contains('aep-person') && !t.classList.contains('open') && t.querySelector('.aep-more');
    if (b) b.click();
  }
  addEventListener('hashchange', openTarget); openTarget();
})();
