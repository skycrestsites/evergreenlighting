// Builds the static site from _src/ — no dependencies.
//   node build.mjs
// Edit the header/footer once in _src/partials, page bodies in _src/pages,
// then rebuild. Everything deployable is written to dist/:
// dist/index.html, dist/gallery/index.html (same URLs as the original
// Squarespace site), dist/404.html, dist/assets, sitemap.xml, robots.txt.
//
// Build placeholders:
//   {{gallery}}          -> every assets/images/gallery/install-NNN.webp (grid + lightbox)
//   {{gallery-teaser:N}} -> the first N gallery photos (home page strip)
//   {{cities}}           -> the service-area city cards, from CITIES below
//
// SEO: titles, descriptions, Open Graph images and structured data (JSON-LD)
// for every page are set in the `pages` array and `schemaFor()` below.

import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const SRC = join(DIR, "_src");
const OUT = join(DIR, "dist");
const IMG = join(DIR, "assets", "images");

/* ------------------------------------------------------------------ */
/* Business details — used in metadata and structured data            */
/* ------------------------------------------------------------------ */
const SITE = "https://www.evergreen-holiday-lighting.com";
const BRAND = "EverGreen Holiday Lighting";
const FACEBOOK = "https://www.facebook.com/profile.php?id=61567592549676";
// Base of operations: West Chester, OH. Service radius: ~40-minute drive.
const GEO = { lat: 39.332, lng: -84.4083 };

// Primary service communities, in the order the original site lists them.
const CITIES = [
  { name: "West Chester", blurb: "Professional holiday lighting installation", county: "Butler County", wiki: "https://en.wikipedia.org/wiki/West_Chester_Township,_Butler_County,_Ohio" },
  { name: "Mason", blurb: "Custom Christmas light displays", county: "Warren County", wiki: "https://en.wikipedia.org/wiki/Mason,_Ohio" },
  { name: "Lebanon", blurb: "Commercial-grade holiday lighting", county: "Warren County", wiki: "https://en.wikipedia.org/wiki/Lebanon,_Ohio" },
  { name: "Monroe", blurb: "Hassle-free Christmas light service", county: "Butler County", wiki: "https://en.wikipedia.org/wiki/Monroe,_Ohio" },
  { name: "Middletown", blurb: "Expert holiday lighting installation", county: "Butler County", wiki: "https://en.wikipedia.org/wiki/Middletown,_Ohio" },
  { name: "Fairfield", blurb: "Professional Christmas light setup", county: "Butler County", wiki: "https://en.wikipedia.org/wiki/Fairfield,_Ohio" },
  { name: "Trenton", blurb: "Custom holiday lighting solutions", county: "Butler County", wiki: "https://en.wikipedia.org/wiki/Trenton,_Ohio" },
  { name: "Franklin", blurb: "Commercial-grade Christmas lights", county: "Warren County", wiki: "https://en.wikipedia.org/wiki/Franklin,_Ohio" },
  { name: "Springboro", blurb: "Professional holiday light installation", county: "Warren County", wiki: "https://en.wikipedia.org/wiki/Springboro,_Ohio" },
];

const PACKAGES = [
  { name: "Essentials Package", description: "Gutter line lighting with commercial-grade C9 bulbs, professional installation and takedown, and secure off-season storage." },
  { name: "Premium Package", description: "Gutter lines, rooflines and side lighting in your choice of colors, custom designed to highlight architectural features." },
  { name: "Ultimate Package", description: "Complete property transformation: full perimeter, landscape and bush lighting, architectural accents and priority support." },
  { name: "Custom Package", description: "Custom lighting for commercial installations, special events and unique architectural challenges." },
];

const pages = [
  {
    slug: "home",
    out: "index.html",
    path: "/",
    title: "Christmas Light Installation West Chester & Cincinnati | EverGreen",
    description:
      "Professional Christmas light installation in West Chester, Mason, Lebanon & Southwest Ohio. Custom design, install, takedown & storage. Free online quote.",
    image: "/assets/images/og-image.jpg",
  },
  {
    slug: "gallery",
    out: "gallery/index.html",
    path: "/gallery",
    crumb: "Gallery",
    title: "Christmas Light Installation Gallery | EverGreen Holiday Lighting",
    description:
      "See real EverGreen Holiday Lighting installs across West Chester, Mason, Lebanon and Southwest Ohio. Commercial-grade C9 displays, custom fit to every home.",
    image: "/assets/images/gallery/install-005.webp",
  },
];

/* ------------------------------------------------------------------ */
/* Structured data                                                     */
/* ------------------------------------------------------------------ */
const areaServed = [
  ...CITIES.map((c) => ({
    "@type": "City",
    name: `${c.name}, OH`,
    containedInPlace: { "@type": "AdministrativeArea", name: `${c.county}, Ohio` },
    sameAs: c.wiki,
  })),
  { "@type": "City", name: "Cincinnati, OH", sameAs: "https://en.wikipedia.org/wiki/Cincinnati" },
  {
    "@type": "GeoCircle",
    geoMidpoint: { "@type": "GeoCoordinates", latitude: GEO.lat, longitude: GEO.lng },
    geoRadius: "60000",
    description: "Within a 40-minute drive of West Chester, Ohio",
  },
];

const business = {
  "@type": ["HomeAndConstructionBusiness", "LocalBusiness"],
  "@id": `${SITE}/#business`,
  name: BRAND,
  description:
    "Professional Christmas light installation in West Chester, Mason, Lebanon and the greater Cincinnati area. Custom design, commercial-grade C9 bulbs, installation, maintenance, takedown and storage.",
  url: `${SITE}/`,
  logo: `${SITE}/assets/images/logo.webp`,
  image: [`${SITE}/assets/images/og-image.jpg`, `${SITE}/assets/images/gallery/install-005.webp`],
  priceRange: "$$",
  address: { "@type": "PostalAddress", addressLocality: "West Chester", addressRegion: "OH", addressCountry: "US" },
  geo: { "@type": "GeoCoordinates", latitude: GEO.lat, longitude: GEO.lng },
  areaServed,
  sameAs: [FACEBOOK],
  knowsAbout: ["Christmas light installation", "Holiday lighting design", "Commercial-grade C9 bulbs", "Roofline lighting", "Landscape lighting"],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Christmas light installation packages",
    itemListElement: PACKAGES.map((p) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: p.name, description: p.description },
    })),
  },
};

const website = {
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  url: `${SITE}/`,
  name: BRAND,
  inLanguage: "en-US",
  publisher: { "@id": `${SITE}/#business` },
};

// Must match the FAQ on the home page word for word.
const HOME_FAQ = [
  [
    "How do I get an estimate for my property?",
    "Getting your estimate is easy with our 100% online system. Simply visit our website, provide your property details and preferences, and receive your custom quote without waiting for appointments or site visits.",
  ],
  [
    "What type of lights do you use?",
    "We use only commercial-grade C9 bulbs that provide superior brightness, durability, and longevity compared to consumer-grade alternatives. These professional lights ensure your display looks stunning throughout the entire holiday season.",
  ],
  [
    "Do you handle everything?",
    "Yes. We provide the lights, hardware, cords, and all installation materials—plus storage and maintenance all season long. You don’t lift a finger.",
  ],
  [
    "What areas do you serve?",
    "We serve all of Southwest Ohio within 40 minutes of West Chester—Mason, Lebanon, Middletown, Fairfield, Springboro, and more.",
  ],
];

function schemaFor(page) {
  const graph = [business, website];
  const pageUrl = SITE + page.path;

  graph.push({
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: page.title,
    description: page.description,
    inLanguage: "en-US",
    isPartOf: { "@id": `${SITE}/#website` },
    about: { "@id": `${SITE}/#business` },
    primaryImageOfPage: SITE + page.image,
  });

  if (page.crumb) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: page.crumb, item: pageUrl },
      ],
    });
  }

  if (page.slug === "home") {
    graph.push({
      "@type": "Service",
      "@id": `${SITE}/#service`,
      name: "Christmas Light Installation",
      serviceType: "Christmas light installation",
      description:
        "Custom-designed holiday lighting with commercial-grade C9 bulbs, including design, professional installation, in-season maintenance, takedown and off-season storage.",
      provider: { "@id": `${SITE}/#business` },
      areaServed,
      offers: { "@type": "Offer", description: "Free online estimate. Save 10% on your second-year installation.", price: "0", priceCurrency: "USD" },
    });
    graph.push({
      "@type": "FAQPage",
      mainEntity: HOME_FAQ.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    });
  }

  if (page.slug === "gallery") {
    graph.push({
      "@type": "ImageGallery",
      "@id": `${pageUrl}#gallery`,
      name: "EverGreen Holiday Lighting installations",
      url: pageUrl,
      image: galleryFiles().map((f) => `${SITE}/assets/images/gallery/${f}`),
    });
  }

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2).replace(/</g, "\\u003c");
}

/* ------------------------------------------------------------------ */
/* Templating                                                          */
/* ------------------------------------------------------------------ */
const read = (p) => readFileSync(join(SRC, p), "utf8");

function includePartials(html, depth = 0) {
  if (depth > 5) throw new Error("Partial include depth exceeded");
  const next = html.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, name) => read(`partials/${name}.html`));
  return next === html ? html : includePartials(next, depth + 1);
}

const escapeAttr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const galleryFiles = () =>
  readdirSync(join(IMG, "gallery"))
    .filter((f) => /^install-\d+\.webp$/.test(f))
    .sort();

function galleryItems(limit) {
  const files = galleryFiles().slice(0, limit ?? Infinity);
  const total = galleryFiles().length;
  return files
    .map((f, i) => {
      const sm = f.replace(".webp", "-sm.webp");
      const alt = `Christmas light installation by EverGreen Holiday Lighting, Southwest Ohio home ${i + 1}`;
      return `      <li class="gallery-item reveal"><button type="button" class="gallery-btn" data-lightbox="gallery" data-src="/assets/images/gallery/${f}" aria-label="Enlarge installation photo ${i + 1} of ${total}"><img src="/assets/images/gallery/${sm}" alt="${alt}" loading="${i < 4 ? "eager" : "lazy"}" decoding="async"></button></li>`;
    })
    .join("\n");
}

function cityCards() {
  return CITIES.map(
    (c) => `          <li class="city reveal">
            <svg class="city-pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="10" r="2.6"/></svg>
            <span><strong>${c.name}</strong><small>${c.blurb}</small></span>
          </li>`
  ).join("\n");
}

function render(page, body) {
  let html = read("layout.html").replace("{{content}}", body);
  html = includePartials(html);
  html = html
    .replace("{{gallery}}", () => galleryItems())
    .replace(/\{\{gallery-teaser:(\d+)\}\}/, (_, n) => galleryItems(Number(n)))
    .replace("{{cities}}", cityCards)
    .replace("{{schema}}", () => schemaFor(page))
    .replaceAll("{{title}}", escapeAttr(page.title))
    .replaceAll("{{description}}", escapeAttr(page.description))
    .replaceAll("{{canonical}}", SITE + page.path)
    .replaceAll("{{og_image}}", SITE + page.image)
    .replaceAll("{{slug}}", page.slug)
    .replaceAll("{{robots}}", page.noindex ? "noindex, follow" : "index, follow, max-image-preview:large")
    .replaceAll("{{year}}", String(new Date().getFullYear()));

  // On the home page, in-page links work without reloading ("/#process" -> "#process")
  if (page.slug === "home") html = html.replace(/href="\/#/g, 'href="#');

  // Mark the current page in the navs
  html = html.replaceAll(`data-nav="${page.slug}"`, `data-nav="${page.slug}" aria-current="page"`);

  const leftover = html.match(/\{\{[^}]*\}\}/);
  if (leftover) throw new Error(`Unreplaced token ${leftover[0]} in ${page.slug}`);
  return html;
}

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */
// Empty dist/ rather than deleting it, so a local server running inside it keeps working
mkdirSync(OUT, { recursive: true });
for (const entry of readdirSync(OUT)) rmSync(join(OUT, entry), { recursive: true, force: true });
cpSync(join(DIR, "assets"), join(OUT, "assets"), { recursive: true });

for (const page of pages) {
  const outPath = join(OUT, page.out);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, render(page, read(`pages/${page.slug}.html`)));
  console.log(`built dist/${page.out}`);
}

writeFileSync(
  join(OUT, "404.html"),
  render(
    {
      slug: "not-found",
      path: "/404",
      title: `Page Not Found | ${BRAND}`,
      description: "This page could not be found.",
      image: "/assets/images/og-image.jpg",
      noindex: true,
    },
    read("pages/404.html")
  )
);

const today = new Date().toISOString().slice(0, 10);
const imageTags = (p) => {
  const imgs = p.slug === "gallery" ? galleryFiles().map((f) => `/assets/images/gallery/${f}`) : [p.image];
  return imgs.map((i) => `<image:image><image:loc>${SITE}${i}</image:loc></image:image>`).join("");
};
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages
  .map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${today}</lastmod><priority>${p.slug === "home" ? "1.0" : "0.7"}</priority>${imageTags(p)}</url>`)
  .join("\n")}
</urlset>
`;
writeFileSync(join(OUT, "sitemap.xml"), sitemap);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log("built dist/404.html, dist/sitemap.xml, dist/robots.txt, copied assets/");
