# Arianna — NYC Photography Portfolio ("Ember")

A one-page portfolio that opens on a single full-screen photograph, then moves through
three draggable film strips — **I. The Last Light**, **II. The Geometry**,
**III. The Quiet** — broken up by full-bleed photographs. Near-black with drifting
ember/violet light, film grain, and big mixed solid/outline/italic type.

Plain HTML/CSS/JS — **no build step, no dependencies, no cost**. Fonts and images are
self-hosted, so the page makes zero external requests.

Earlier design sketches live in `concepts/` (1-editorial, 2-cinema, 3-ember) — safe to
delete whenever you like.

```
index.html          The whole site (hero, gallery, about, contact, footer, lightbox)
styles.css          All styling (mobile-first, dark theme)
main.js             Menu, scroll reveal, image fade-in, lightbox
favicon.svg         Little "A" tab icon
og-image.jpg        Social-share preview card (1200×630)
netlify.toml        Hosting config (caching + security headers)
assets/
  originals/        Full-size source photos (kept for re-exporting)
  img/              Web-optimized photos (auto-generated — don't edit by hand)
fonts/              Self-hosted Fraunces + Inter (woff2)
scripts/
  optimize-images.sh    Re-export web images (wrapper)
  optimize-images.py    …the actual optimizer (Python + Pillow)
```

---

## ✅ Before you publish — fill in the real details

Everything works now with safe placeholders. Open **`index.html`** and replace:

1. **Instagram** — search for `https://www.instagram.com/` (appears in the Contact
   section and the footer) and put her real profile URL, e.g.
   `https://www.instagram.com/her.handle`.
2. **Email** — search for `arianna@example.com` (Contact button + footer) and swap
   in her real address.
3. **Name** — the site uses just “Arianna”. If you want her full name, edit the
   hero (`<h1 class="hero__name">`), the `<title>`, and the footer.
4. **Her photo** — the About section currently reuses one of her images as a stand-in.
   When you have a headshot of Arianna, drop it in and update the `<img>` in the
   `about__portrait` block.
5. **(After deploy)** set `og:url` / `og:image` to the full site URL so link
   previews work everywhere (see the comment near the top of `index.html`).

The written bio/tagline is a **starting draft** — edit freely in the About section.

---

## 🚀 Put it online (free, Netlify)

**Easiest — drag & drop**
1. Go to <https://app.netlify.com/drop>
2. Drag this whole `arianna website` folder onto the page.
3. Done — you get a free `something.netlify.app` address. Rename it under
   *Site settings → Change site name*.

To replace your existing Netlify site, open that site → *Deploys* → drag the folder
onto the deploy area (or delete the old site first).

**Or with the CLI**
```bash
npm install -g netlify-cli
netlify deploy --prod
```

**Contact form:** it uses Netlify Forms (free). Submissions show up in your Netlify
dashboard under **Forms**. Turn on email notifications there if you want them in your
inbox. (The form only works once the site is hosted on Netlify.)

**Custom domain (later):** buy a domain anywhere, then in Netlify go to
*Domain settings → Add a domain*. HTTPS is automatic and free.

> **Note on `assets/originals/`:** the site never loads these full-res files — it
> only uses the optimized ones in `assets/img/`. They're kept as the master copies
> for re-exporting. If you'd rather not upload ~168 MB (and keep her print-res files
> private), you can **delete `assets/originals/` before deploying** — just keep a copy
> somewhere safe so you can re-run the optimizer later.

---

## 📷 Adding or changing photos

1. Put the new full-size photo(s) in `assets/originals/` with a lowercase,
   dash-separated name (e.g. `central-park-dawn.jpg`).
2. Regenerate the web-sized versions:
   ```bash
   bash scripts/optimize-images.sh
   ```
   This creates 1200px + 2000px WebP **and** JPEG versions plus a blur-up
   placeholder, and updates `assets/img/manifest.json`.
3. In `index.html`, copy an existing `<figure class="shot">…</figure>` block into
   whichever strip fits, and update the filename, dimensions, `--lqip` (from
   `manifest.json`), the number, caption, and `alt` text. Use
   `class="shot shot--wide"` for landscape photos.
4. Re-deploy (drag the folder onto Netlify again).

> Tip: keep the gallery curated — 15–35 of her strongest shots looks far more
> professional than everything at once. Portraits are currently light; a handful more
> people shots would round it out.

## Preview locally
```bash
python3 -m http.server 8000
```
then open <http://localhost:8000>.
