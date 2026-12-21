(() => {
  /**
   * Live Instagram Feed for @byabnyu via Behold.so
   * Tries the Behold JSON endpoint first so posts render directly inside
   * the custom .ig-embed grid; falls back to <behold-widget> if needed.
   */
  const FEED_ID = 'yg2ij75KujVJYSHeiRZh';
  const FEED_URL = `https://feeds.behold.so/${FEED_ID}`;
  const PROFILE_URL = 'https://instagram.com/byabnyu';
  const MAX_POSTS = 6;

  const container = document.getElementById('ig-embed');
  if (!container || !FEED_ID) return;

  const mountWidgetFallback = () => {
    container.classList.add('is-widget');
    container.innerHTML = `<behold-widget feed-id="${FEED_ID}"></behold-widget>`;
    if (!window.__bhldScript) {
      window.__bhldScript = true;
      const s = document.createElement('script');
      s.type = 'module';
      s.src = 'https://w.behold.so/widget.js';
      document.head.append(s);
    }
  };

  const loadFeed = async () => {
    try {
      const res = await fetch(FEED_URL);
      if (!res.ok) {
        mountWidgetFallback();
        return;
      }
      const data = await res.json();
      const posts = (Array.isArray(data) ? data : data.posts || data.data || []).slice(0, MAX_POSTS);
      if (!posts.length) {
        mountWidgetFallback();
        return;
      }

      const frag = document.createDocumentFragment();
      posts.forEach((post, i) => {
        const isVideo = post.mediaType === 'VIDEO' || post.media_type === 'VIDEO';
        const imgUrl = isVideo
          ? (post.thumbnailUrl || post.thumbnail_url || post.sizes?.medium?.mediaUrl || post.mediaUrl || post.media_url)
          : (post.sizes?.medium?.mediaUrl || post.mediaUrl || post.media_url);
        if (!imgUrl) return;

        const a = document.createElement('a');
        a.className = 'post has-img';
        a.href = post.permalink || PROFILE_URL;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';

        const caption = (post.caption || '').trim().replace(/\s+/g, ' ');
        const shortCaption = caption.length > 90 ? caption.slice(0, 89) + '…' : caption;
        a.setAttribute('aria-label', shortCaption || `Instagram post ${i + 1} by @byabnyu`);

        const img = document.createElement('img');
        img.src = imgUrl;
        img.alt = shortCaption || `Instagram post ${i + 1} by @byabnyu`;
        img.width = 400;
        img.height = 400;
        img.loading = 'lazy';
        img.decoding = 'async';

        a.appendChild(img);
        frag.appendChild(a);
      });

      if (frag.childNodes.length) {
        container.innerHTML = '';
        container.appendChild(frag);
      } else {
        mountWidgetFallback();
      }
    } catch {
      mountWidgetFallback();
    }
  };

  loadFeed();
})();
