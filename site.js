// Behaviour for the static portfolio page (replaces the original React bundle's interactions).
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sections = { About: 'about', Education: 'education', Projects: 'projects', Services: 'services', Tech: 'tech', Contact: 'contact' };
  var menu = document.getElementById('mobile-menu');

  function scrollToId(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var y = el.getBoundingClientRect().top + window.scrollY - 70;
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }

  // Nav buttons, theme toggle, mobile menu
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var aria = b.getAttribute('aria-label');
    var label = (b.getAttribute('data-nav') || b.textContent || '').trim();

    if (aria === 'Toggle theme') {
      var d = document.documentElement;
      var next = d.classList.contains('dark') ? 'light' : 'dark';
      d.classList.remove('light', 'dark');
      d.classList.add(next);
      try { localStorage.setItem('theme', next); } catch (err) {}
      return;
    }
    if (aria === 'Toggle menu') {
      if (menu) { menu.classList.toggle('open'); b.setAttribute('aria-expanded', menu.classList.contains('open')); }
      return;
    }
    if (sections[label]) {
      e.preventDefault();
      if (menu) menu.classList.remove('open');
      scrollToId(sections[label]);
      return;
    }
    if (b.closest('nav') && /^MO/.test(label)) {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    }
  });

  // Top bar turns into a floating pill after scrolling, as on the original
  var bar = document.querySelector('[data-navbar]');
  if (bar) {
    var atTop = ['mt-5', 'px-0'];
    var scrolled = ['mt-2.5', 'rounded-full', 'border', 'border-border', 'bg-background/80', 'backdrop-blur-xl', 'shadow-lg', 'shadow-black/5', 'px-4'];
    var state = null;
    var update = function () {
      var s = window.scrollY > 40;
      if (s === state) return;
      state = s;
      atTop.forEach(function (c) { bar.classList.toggle(c, !s); });
      scrolled.forEach(function (c) { bar.classList.toggle(c, s); });
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // Fade-in on scroll
  var els = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  // Stat counters count up when they come into view
  document.querySelectorAll('span.tabular-nums').forEach(function (s) {
    var m = s.textContent.trim().match(/^(\d+)(.*)$/);
    if (!m || reduce || !('IntersectionObserver' in window)) return;
    var target = +m[1], suffix = m[2];
    s.textContent = '0' + suffix;
    var o = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      o.disconnect();
      var t0 = null;
      var step = function (t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / 1400);
        s.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    o.observe(s);
  });

  // Contact form opens the visitor's email app with the message filled in (as the original did)
  var form = document.querySelector('form');
  var mail = document.querySelector('a[href^="mailto:"]');
  if (form && mail) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var to = mail.getAttribute('href').replace(/^mailto:/, '');
      var name = form.elements.name ? form.elements.name.value : '';
      var from = form.elements.email ? form.elements.email.value : '';
      var msg = form.elements.message ? form.elements.message.value : '';
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('Portfolio inquiry from ' + name) +
        '&body=' + encodeURIComponent(msg + '\n\n' + name + ' <' + from + '>');
    });
  }
})();
