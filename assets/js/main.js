(() => {
  const root = document.documentElement;
  root.classList.add('js');

  // Scale hero composition proportionally to viewport width
  const fit = () => {
    root.style.setProperty('--s', (Math.min(root.clientWidth, 1600) / 476).toFixed(4));
  };
  fit();
  addEventListener('resize', fit);

  // Sticky header backdrop + clear scroll-spy when back in the hero
  const bar = document.getElementById('top');
  const hero = document.querySelector('.hero');
  const links = [...document.querySelectorAll('[data-nav]')];

  const clearNav = () => links.forEach(l => l.removeAttribute('aria-current'));
  const onScroll = () => {
    bar.classList.toggle('stuck', scrollY > 8);
    if (hero && scrollY < hero.offsetHeight * 0.45) clearNav();
  };
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  // Current section indicator in the nav
  const spy = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          links.forEach(link => {
            if (link.getAttribute('href') === '#' + entry.target.id) {
              link.setAttribute('aria-current', 'location');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        }
      });
    },
    { rootMargin: '-40% 0px -50% 0px' }
  );
  ['work', 'about', 'contact'].forEach(id => {
    const el = document.getElementById(id);
    if (el) spy.observe(el);
  });

  // Work cards reveal once (compositor-friendly opacity + transform)
  const reveal = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          reveal.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px 80px 0px' }
  );
  document.querySelectorAll('.proj').forEach(p => reveal.observe(p));

  // Copy email button
  const cb = document.getElementById('copy');
  const ct = document.getElementById('copyTxt');
  const ci = document.getElementById('copyIc');
  const live = document.getElementById('copyLive');
  if (cb && ct && ci && live) {
    cb.addEventListener('click', async () => {
      const mail = cb.dataset.email;
      try {
        await navigator.clipboard.writeText(mail);
      } catch {
        const t = document.createElement('textarea');
        t.value = mail;
        document.body.append(t);
        t.select();
        try {
          document.execCommand('copy');
        } catch {}
        t.remove();
      }
      cb.classList.add('done');
      ct.textContent = 'copied';
      ci.firstElementChild.setAttribute('href', '#i-check');
      live.textContent = 'Email address copied';
      setTimeout(() => {
        cb.classList.remove('done');
        ct.textContent = mail;
        ci.firstElementChild.setAttribute('href', '#i-copy');
        live.textContent = '';
      }, 1800);
    });
  }

  // Mascot leans subtly toward the pointer (mouse only, respects reduced motion)
  const tilt = document.getElementById('tilt');
  if (
    tilt &&
    matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    let tx = 0, ty = 0, tr = 0;
    let x = 0, y = 0, r = 0;
    let raf = 0;
    const step = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      r += (tr - r) * 0.08;
      tilt.style.setProperty('--tx', x.toFixed(2) + 'px');
      tilt.style.setProperty('--ty', y.toFixed(2) + 'px');
      tilt.style.setProperty('--tr', r.toFixed(3) + 'deg');
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.05 ? requestAnimationFrame(step) : 0;
    };
    addEventListener(
      'pointermove',
      e => {
        const nx = e.clientX / innerWidth - 0.5;
        const ny = e.clientY / innerHeight - 0.5;
        tx = nx * 14;
        ty = ny * 8;
        tr = nx * 2.2;
        if (!raf) raf = requestAnimationFrame(step);
      },
      { passive: true }
    );
  }
})();
