# abnyu. — Portfolio Website

Static portfolio website for **abnyu** (`@byabnyu`), organized into clean, cacheable assets with zero build step required.

## Project Structure

```text
site/
├── index.html                          # Main entry page
├── assets/
│   ├── css/
│   │   └── styles.css                  # All styles, responsive layout, animations & gallery modal
│   ├── js/
│   │   ├── main.js                     # Hero scaling, sticky nav, scroll-spy, card reveal, copy email, tilt
│   │   ├── loader.js                   # Intro logo + water-wave loader (with reduced-motion support)
│   │   ├── gallery.js                  # Pop-up gallery modal & project explanations
│   │   └── instagram.js                # Live-updating Instagram feed (Behold.so / JSON)
│   ├── fonts/
│   │   ├── bricolage-grotesque.woff2   # Display variable font
│   │   └── dm-sans.woff2               # Body variable font
│   └── images/
│       ├── mascot.png                  # Hero mascot illustration
│       ├── og-image.png                # 1200x630 Open Graph / social share preview
│       ├── apple-touch-icon.png        # 180x180 iOS home screen icon
│       └── work/
│           ├── branding.jpg            # Branding cover
│           └── posters.jpg             # Posters cover
├── docs/
│   └── cv.pdf                          # Resume PDF
├── _archive/                           # Previous single-file HTML drafts (safe backup; omit when deploying)
└── README.md
```

## Remaining Quick Steps Before Publishing

1. **Connect Live Instagram Feed (`@byabnyu`):**
   - Switch `@byabnyu` to a free **Creator** account in the Instagram app.
   - Sign up free at [behold.so](https://behold.so), connect `@byabnyu`, and create a **JSON feed**.
   - Paste your Behold JSON URL into `FEED_URL` at the top of `assets/js/instagram.js`.
2. **Swap Email Address:** Replace `you@example.com` in `index.html` (`mailto:` and `#copy` button `data-email`) once your new email is ready.
3. **Add More Work / Illustration Cover:** Drop `illustration.jpg` (and any extra slides) into `assets/images/work/`, uncomment its `<img>` in `index.html`, and add entries to `PROJECTS` in `assets/js/gallery.js`.
