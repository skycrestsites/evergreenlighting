# EverGreen Holiday Lighting

A hand-coded static rebuild of the Squarespace site at evergreen-holiday-lighting.com. It keeps the same pages, URLs, copy, images, brand colours and fonts. The layout has been refined: it is cleaner, mobile-first, and adds local SEO metadata for West Chester, OH and the surrounding Southwest Ohio service area.

## Run it locally

```bash
npm run dev        # builds, then serves at http://localhost:8080
```

Or run `node build.mjs` and serve the `dist/` folder with any static server. Links are root-relative (`/gallery`, `/assets/...`), so open the pages through a server, not by double-clicking the files.

## Editing

| What | Where |
| --- | --- |
| Header, nav, mobile menu | `_src/partials/header.html` |
| Footer | `_src/partials/footer.html` |
| Mobile quote bar, photo viewer | `_src/partials/mobile-bar.html`, `_src/partials/lightbox.html` |
| Page content | `_src/pages/home.html`, `_src/pages/gallery.html`, `_src/pages/404.html` |
| Page titles, meta descriptions, social images | `pages` array in `build.mjs` |
| Service-area cities, packages, FAQ used in structured data | constants at the top of `build.mjs` |
| Styles and design tokens | `assets/css/styles.css` (the `:root` variables at the top) |
| Menu, lightbox, FAQ, form, scroll reveals | `assets/js/main.js` |

After you edit anything, run `node build.mjs`. It rebuilds the deployable site into `dist/`: `index.html`, `gallery/index.html`, `404.html`, `sitemap.xml`, `robots.txt` and a copy of `assets/`. `dist/` is generated and isn't committed, so make edits in `_src/` and `assets/`, never in `dist/`.

Build placeholders:

- `{{gallery}}` becomes the gallery grid, one tile per `assets/images/gallery/install-NNN.webp`, each with an `-sm` thumbnail. To add photos, drop more numbered `.webp` files (plus `-sm` versions) into that folder and rebuild.
- `{{gallery-teaser:8}}` shows the first 8 of those photos on the home page.
- `{{cities}}` becomes the service-area city cards, built from `CITIES` in `build.mjs`.

If you change the FAQ on the home page, update `HOME_FAQ` in `build.mjs` too, so the structured data matches the page.

## Design

Brand values come from the original Squarespace theme:

- **Fonts:** Manrope 800 for headings, Poppins for body text and buttons (Google Fonts).
- **Colours:** red `#b80000` (buttons, with the original's red glow), greens `#29b527`, `#63c132`, `#205b00` and `#236002`.
- **Signature details:** the translucent red highlight on headlines, the candy-cane stripe on "100% Online Estimates", the dark-green bordered "Complete Hassle-Free Service" card, and the dark-green scrollbar.

## SEO

Every page gets:

- A unique title and meta description that name the area.
- A canonical URL.
- Open Graph and Twitter card tags (1200×630 share image).
- Geo meta tags for West Chester, OH.
- JSON-LD structured data.

The structured data includes:

- A `HomeAndConstructionBusiness` / `LocalBusiness` on every page. Its service area lists West Chester, Mason, Lebanon, Monroe, Middletown, Fairfield, Trenton, Franklin, Springboro and Cincinnati, each with its county and Wikipedia link, plus a 60 km `GeoCircle` around West Chester (the "40-minute drive"). It also carries the four packages as an offer catalogue and the Facebook profile.
- `Service` and `FAQPage` on the home page.
- `BreadcrumbList` and `ImageGallery` on the gallery page.

The build also writes `sitemap.xml` (with image entries) and `robots.txt`.

## Before going live

1. **Connect the quote form.** Set `FORM_ENDPOINT` at the top of `assets/js/main.js` to a form backend (Formspree, Web3Forms, Basin, Getform, or your own API). The original site lists no public email or phone number, so until this is set the form validates the entries and then asks the visitor to message EverGreen on Facebook.
2. **Deploy.** Vercel is already configured: `vercel.json` sets the build command to `node build.mjs` and the output directory to `dist`, so every push to `main` redeploys. It also redirects the old Squarespace URLs `/home` and `/cart`. On another host, use the same build command and set the publish directory to `dist`.
3. **Search Console.** After the domain points at the new site, submit `https://www.evergreen-holiday-lighting.com/sitemap.xml` in Google Search Console.
