(() => {
  /**
   * Gallery catalog — add more items to any category's `items` array!
   * Each item supports:
   *  - title:       Work title
   *  - year:        Year string (e.g. "2024")
   *  - tags:        Short array of role/medium pills
   *  - image:       Path relative to index.html (or null for typographic placeholder)
   *  - alt:         Descriptive alt text for accessibility
   *  - fit:         "contain" (full artwork visible, e.g. posters/banners) or "cover"
   *  - bg:          Optional backdrop CSS color/gradient for the image stage
   *  - glyph:       Fallback monogram if image is null
   *  - description: Explanation of the work, concept, and process
   */
  const PROJECTS = {
    branding: {
      title: 'branding',
      subtitle: 'identities & logos',
      items: [
        {
          title: 'Satiruk Cleanup Day',
          year: '2024',
          tags: ['Event Identity', 'Banner', 'Typography'],
          image: 'assets/images/work/branding.jpg',
          alt: 'Satiruk Cleanup Day event identity banner featuring custom coastal hand-lettering and palm motifs',
          fit: 'contain',
          bg: 'linear-gradient(140deg, #e7f3ff, #cfe6ff)',
          description:
            'Visual identity and event banner for Satiruk Cleanup Day (3 Maret 2024). Built around playful, hand-crafted display lettering and a palm-tree mark to keep the environmental campaign approachable and community-driven across print banners and local signage.'
        }
      ]
    },
    posters: {
      title: 'posters',
      subtitle: 'print & competition work',
      items: [
        {
          title: 'Don’t Let Cataract Blind You',
          year: '2023',
          tags: ['1st Place · FK UPR', 'Public Health', 'Illustration'],
          image: 'assets/images/work/posters.jpg',
          alt: 'Public health poster titled Don’t Let Cataract Blind You with bold editorial typography and eye-care illustrations',
          fit: 'contain',
          bg: '#dcebff',
          description:
            '1st place winner at the Medical Health Public Poster Competition (FK UPR, 2023). Designed to make cataract symptoms, risk factors, and prevention scannable at a glance using high-contrast display type, structured visual hierarchy, and custom iconographic illustrations.'
        }
      ]
    },
    illustration: {
      title: 'illustration',
      subtitle: 'characters & pixel art',
      items: [
        {
          title: 'Mascot & Character Studies',
          year: '2026',
          tags: ['Character Design', 'Illustration', 'Branding'],
          image: 'assets/images/mascot.png',
          alt: 'abnyu’s mascot character wearing a navy suit, sunglasses, and blue sneakers',
          fit: 'contain',
          bg: 'linear-gradient(180deg, #ffffff, #bfe0ff)',
          description:
            'Original character design created for the abnyu. portfolio. Balances clean geometric silhouettes with painterly shading, anchored in the brand’s cobalt-and-navy palette.'
        },
        {
          title: 'Pixel-Art Side Quests',
          year: 'WIP',
          tags: ['Pixel Art', 'Sprites'],
          image: null,
          glyph: 'px',
          bg: 'linear-gradient(140deg, #0b2a8f, #06185c)',
          glyphColor: '#55adfa',
          alt: '',
          description:
            'A growing archive of pixel-art scenes, sprites, and experiments. Add your pixel-art exports to assets/images/work/ and list them in assets/js/gallery.js.'
        }
      ]
    }
  };

  const modal = document.getElementById('galleryModal');
  if (!modal) return;

  const titleEl = document.getElementById('galTitle');
  const subEl = document.getElementById('galSub');
  const countEl = document.getElementById('galCount');
  const stageEl = document.getElementById('galStage');
  const itemTitleEl = document.getElementById('galItemTitle');
  const itemYearEl = document.getElementById('galItemYear');
  const tagsEl = document.getElementById('galTags');
  const descEl = document.getElementById('galDesc');
  const prevBtn = document.getElementById('galPrev');
  const nextBtn = document.getElementById('galNext');
  const closeBtn = document.getElementById('galClose');
  const dotsEl = document.getElementById('galDots');
  const navWrap = document.getElementById('galNav');

  let currentKey = null;
  let currentIndex = 0;
  let lastTrigger = null;

  const setUrlState = key => {
    try {
      const url = new URL(location.href);
      if (key) url.searchParams.set('work', key);
      else url.searchParams.delete('work');
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch {}
  };

  const renderSlide = () => {
    const project = PROJECTS[currentKey];
    if (!project) return;
    const items = project.items;
    const item = items[currentIndex];
    const multi = items.length > 1;

    titleEl.textContent = project.title;
    subEl.textContent = project.subtitle;
    countEl.textContent = multi ? `${currentIndex + 1} / ${items.length}` : '1 / 1';

    // Image or typographic placeholder
    stageEl.innerHTML = '';
    stageEl.style.background = item.bg || '#e7f2ff';
    if (item.image) {
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.alt || item.title;
      img.className = item.fit === 'cover' ? 'fit-cover' : 'fit-contain';
      img.decoding = 'async';
      stageEl.appendChild(img);
    } else {
      const ph = document.createElement('span');
      ph.className = 'gal-glyph';
      ph.setAttribute('aria-hidden', 'true');
      ph.textContent = item.glyph || project.title.slice(0, 2);
      if (item.glyphColor) ph.style.color = item.glyphColor;
      stageEl.appendChild(ph);
    }

    itemTitleEl.textContent = item.title;
    itemYearEl.textContent = item.year || '';
    itemYearEl.hidden = !item.year;
    descEl.textContent = item.description || '';

    tagsEl.innerHTML = '';
    (item.tags || []).forEach(tag => {
      const li = document.createElement('li');
      li.textContent = tag;
      tagsEl.appendChild(li);
    });

    navWrap.hidden = !multi;
    prevBtn.disabled = !multi;
    nextBtn.disabled = !multi;

    dotsEl.innerHTML = '';
    if (multi) {
      items.forEach((it, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'gal-dot' + (idx === currentIndex ? ' active' : '');
        dot.setAttribute('aria-label', `View ${it.title} (${idx + 1} of ${items.length})`);
        dot.setAttribute('aria-current', idx === currentIndex ? 'true' : 'false');
        dot.addEventListener('click', () => {
          currentIndex = idx;
          renderSlide();
        });
        dotsEl.appendChild(dot);
      });
    }
  };

  const openGallery = (key, triggerEl) => {
    if (!PROJECTS[key]) return;
    currentKey = key;
    currentIndex = 0;
    lastTrigger = triggerEl || document.activeElement;
    renderSlide();
    setUrlState(key);
    document.documentElement.classList.add('modal-open');
    if (!modal.open) modal.showModal();
    closeBtn.focus();
  };

  const closeGallery = () => {
    if (modal.open) modal.close();
  };

  modal.addEventListener('close', () => {
    document.documentElement.classList.remove('modal-open');
    setUrlState(null);
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
    lastTrigger = null;
  });

  // Backdrop click closes dialog
  modal.addEventListener('click', e => {
    if (e.target === modal) closeGallery();
  });

  closeBtn.addEventListener('click', closeGallery);

  const step = delta => {
    const project = PROJECTS[currentKey];
    if (!project || project.items.length < 2) return;
    currentIndex = (currentIndex + delta + project.items.length) % project.items.length;
    renderSlide();
  };

  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));

  modal.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    }
  });

  // Attach to project cards
  document.querySelectorAll('[data-gallery]').forEach(trigger => {
    trigger.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      openGallery(trigger.dataset.gallery, trigger);
    });
  });

  // Deep-link support: open automatically if ?work=<key> is in the URL
  const initialWork = new URLSearchParams(location.search).get('work');
  if (initialWork && PROJECTS[initialWork]) {
    const openInitial = () => openGallery(initialWork, document.querySelector(`[data-gallery="${initialWork}"]`));
    if (document.getElementById('loader')) {
      document.addEventListener('loader:done', openInitial, { once: true });
    } else {
      openInitial();
    }
  }
})();
