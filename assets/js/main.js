(function () {
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Experience: extra bullets are plain content until this script folds them
  var moreBtn = document.getElementById('moreExpBtn');
  var more = document.getElementById('moreExp');
  if (moreBtn && more) {
    var fold = function (open) {
      var label = moreBtn.querySelector('[data-i18n]');
      var key = open ? 'exp.less' : 'exp.more';
      more.hidden = !open;
      moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      label.setAttribute('data-i18n', key);
      if (window.i18n) label.innerHTML = window.i18n.t(key);
    };
    moreBtn.hidden = false;
    fold(false);
    moreBtn.addEventListener('click', function () { fold(more.hidden); });
  }

  // Hero icons: gentle parallax from the mouse, paused when not visible
  var stage = document.getElementById('heroStage');
  var hero = document.getElementById('about');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (stage && hero) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        stage.classList.toggle('is-offscreen', !entries[0].isIntersecting);
      }).observe(stage);
    }
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var target = [0, 0];
      var now = [0, 0];
      var frame = 0;
      var tick = function () {
        now[0] += (target[0] - now[0]) * 0.08;
        now[1] += (target[1] - now[1]) * 0.08;
        stage.style.setProperty('--mx', now[0].toFixed(3));
        stage.style.setProperty('--my', now[1].toFixed(3));
        var moving = Math.abs(target[0] - now[0]) + Math.abs(target[1] - now[1]) > 0.004;
        frame = moving && !calm.matches ? requestAnimationFrame(tick) : 0;
      };
      var aim = function (x, y) {
        if (calm.matches) return;
        target = [x, y];
        if (!frame) frame = requestAnimationFrame(tick);
      };
      hero.addEventListener('pointermove', function (e) {
        aim(e.clientX / window.innerWidth * 2 - 1, e.clientY / window.innerHeight * 2 - 1);
      });
      hero.addEventListener('pointerleave', function () { aim(0, 0); });
    }
  }

  // In-page links: a long smooth scroll sometimes stops short of its section.
  // Once the scroll settles, check the position and correct it.
  var settleId = 0;
  var stopSettle = function () { settleId++; };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (type) {
    window.addEventListener(type, stopSettle, { passive: true });
  });
  var settle = function (el) {
    var id = ++settleId;
    var last = null;
    var still = 0;
    var fixes = 0;
    var timer = setInterval(function () {
      if (id !== settleId) { clearInterval(timer); return; }
      var y = window.scrollY;
      still = y === last ? still + 1 : 0;
      last = y;
      if (still < 3) return;
      still = 0;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var want = Math.min(max, Math.max(0, y + el.getBoundingClientRect().top));
      if (Math.abs(want - y) > 2 && fixes < 5) {
        fixes++;
        window.scrollTo({ top: want, behavior: 'auto' });
      } else {
        clearInterval(timer);
      }
    }, 60);
  };
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function () {
      var el = document.getElementById(link.getAttribute('href').slice(1));
      if (el) settle(el);
    });
  });
})();
