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
