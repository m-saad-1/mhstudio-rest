import { projects, services, stages, faq, budgets } from "./data.js";
const nav = [
  ["/", "Home"],
  ["/work", "Work"],
  ["/services", "Services"],
  ["/about", "About"],
  ["/process", "Process"],
  ["/contact", "Contact"],
];
const arrow =
  '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 20 20 4M4 4h16v16"/></svg>';
const mark =
  '<svg class="mark" viewBox="0 0 88 40" fill="currentColor" aria-hidden="true"><path d="M0 39 12 1h13l2 17L39 1h14L41 39H30l6-19-15 19h-2l-3-19-6 19ZM45 39 57 1h11l-4 13h9l4-13h11L76 39H65l5-15h-9l-5 15Z"/></svg>';
const link = (to, label) =>
  `<a class="action" href="${to}">${label}${arrow}</a>`;
const cta = link("/contact", "Start a project");
const logo = `<a class="logo" aria-label="MhStudio home" href="/">${mark}</a>`;
const links = (path, menu = false) =>
  nav
    .map(
      ([url, label], i) =>
        `<a ${path === url || (url !== "/" && path.startsWith(url + "/")) ? 'aria-current="page"' : ""} href="${url}" ${menu ? 'data-photo="' + ["studio", "seven-guys", "feeka", "studio", "jango", "seven-guys"][i] + '"' : ""}>${label}</a>`,
    )
    .join("");
const header = (
  path,
) => `<a class="skip" href="#main">Skip to content</a><header>${logo}<nav aria-label="Primary">${links(path)}</nav>${cta}<button class="burger" aria-label="Open menu" aria-haspopup="dialog"><i></i><i></i></button></header>
<dialog aria-label="Site menu"><div class="menuTop">${logo}<button class="close">Close ×</button></div><div class="menuBody"><nav aria-label="All pages">${links(path, true)}</nav><figure><img src="/studio-sm.webp" loading="lazy" alt=""></figure></div></dialog>`;
// A single vector contour repeated around the monogram, drawn without a second canvas.
const opening = `<div id="boot" aria-hidden="true">
  <div class="press">
    <svg class="coil" viewBox="-160 -160 320 320" fill="none">
      <defs><linearGradient id="foil" x2="1" y2="1"><stop stop-color="#9e3611"/><stop offset=".32" stop-color="#ffb574"/><stop offset=".63" stop-color="#c44b18"/><stop offset="1" stop-color="#f99d61"/></linearGradient></defs>
      <g stroke="url(#foil)" stroke-width=".65">${Array.from({ length: 26 }, (_, i) => `<ellipse rx="${148 - i * 1.24}" ry="${68 + i * 1.55}" transform="rotate(${i * 6.92})"/>`).join("")}</g>
    </svg>
    <div class="ingot">${mark.repeat(3)}</div>
  </div>
  <div class="boot-caption"><strong>MhStudio<sup>™</sup></strong><span class="track"><i></i></span><small>000</small></div>
</div>`;
const scene = '<div class="scene" aria-hidden="true"></div>';
const word = '<span class="word">MhStudio</span>';
const hero = `<section class="hero copper"><h1 aria-label="MhStudio"><span class="word" aria-hidden="true">${[..."MhStudio"].map((l, i) => `<span style="--i:${i}">${l}</span>`).join("")}</span><sup>™</sup></h1>${scene}
<div class="heroBase"><div class="statement"><p>Independent digital studio<br>for design & development.</p>${cta}</div>
<a class="scroll" aria-label="Scroll to explore" href="#intro"><span>↓</span> Scroll to explore</a>
<a class="feature" href="/work" data-cursor="View"><div class="plate"><img src="/bunze-preview.webp" width="140" height="90" alt=""></div><span>Selected work ${arrow}</span></a></div></section>`;
const label = (text) => `<div class="label">${text}</div>`;
const intro = `<section id="intro" class="section split">${label("The studio")}<div><h2 class="reveal">We shape how brands look, move and work on the web.</h2>${link("/about", "About MhStudio")}</div></section>`;
const photo = (n, alt = "", lazy = true) =>
  `<img ${lazy ? 'loading="lazy"' : ""} src="/${n}.webp" srcset="/${n}-sm.webp 440w, /${n}-md.webp 800w, /${n}.webp ${n === "studio" ? 1000 : n.startsWith("service-") ? 1122 : 1600}w" decoding="async" ${lazy ? 'fetchpriority="low"' : 'fetchpriority="high"'} sizes="${lazy ? "(max-width: 760px) 90vw, 52vw" : "100vw"}" width="1000" height="666" alt="${alt}">`;
const image = (n, alt = "", lazy = true) =>
  `<div class="plate ${n === "studio" ? "" : "project-art"}" data-cursor="Explore">${photo(n, alt, lazy)}</div>`;
const study = (p) =>
  `<a class="study" href="/work/${p.slug}" data-scope="${p.category}" data-cursor="View"><div style="view-transition-name:art-${p.slug}">${image(p.slug, p.alt)}</div><div class="caption"><h3>${p.name} ${arrow}</h3><span>${p.industry}</span></div></a>`;
const work = (full = false) =>
  `<section class="section dark work">${full ? `<div class="filters" role="group" aria-label="Filter projects">${["All work", "Cafés & bakeries", "Burgers & pizza"].map((x, i) => `<button aria-pressed="${!i}">${x}</button>`).join("")}</div>` : `<div class="row"><h2>Selected work</h2>${link("/work", "All work")}</div>`}<div class="studies">${projects
    .slice(0, full ? projects.length : 3)
    .map(study)
    .join("")}</div></section>`;
const index = `<section class="section serviceIndex">${label("Expertise")}<h2>Services</h2><div class="columns"><figure>${services.map((s) => photo(s.image, s.alt)).join("")}</figure><div>${services.map((s, i) => `<a href="/services/${s.slug}"><small>0${i + 1}</small><div><h3>${s.title}</h3><p>${s.lead}</p></div>${arrow}</a>`).join("")}</div></div>${link("/services", "Explore services")}</section>`;
const sequence = `<div class="sequence"><section class="pin copper">${scene}<div class="kinetic">${["Shape", "Motion", "Code"].map((x, i) => `<h2><small>0${i + 1} / 03</small>${x}</h2>`).join("")}</div><span>From sketch to screen</span></section></div>`;
const philosophy = `<section class="section philosophy dark">${image("studio", "An editorial study of print proofs and a metal object")}<div>${label("Our philosophy")}<h2>Design in the browser.</h2><p>A static layout can hide a lot. A slow transition, an awkward thumb reach, a title that wraps badly. We put the work on real screens early, while those decisions are still easy to change.</p>${link("/about", "Our approach")}</div></section>`;
const processSection = `<section class="section process"><div class="row"><h2>Process</h2>${link("/process", "Full process")}</div><div class="processGrid"><div class="diagram" aria-hidden="true"><svg viewBox="0 0 300 300">${stages.map((_, i) => `<ellipse cx="150" cy="150" rx="143" ry="56" transform="rotate(${i * 24} 150 150)"/>`).join("")}</svg><b>01</b></div><div>${stages.map(([name, copy, output], i) => `<article><small>0${i + 1} / 07</small><h3>${name}</h3><p>${copy}</p><strong>${output}</strong></article>`).join("")}</div></div></section>`;
const tools = `<section class="section dark ledger">${label("Capabilities")}<h2>Inside the build</h2>${[
  ["Art direction", "Type systems, image direction, layout", "Figma / SVG"],
  [
    "Creative coding",
    "Sculptures, shaders, transitions",
    "Three.js / GLSL / GSAP",
  ],
  ["Engineering", "Responsive pages, forms, storage", "Node.js / SQLite"],
  [
    "Quality",
    "Viewport, interaction and accessibility checks",
    "Playwright / axe",
  ],
]
  .map(
    (t) =>
      `<div class="tool"><h3>${t[0]}</h3><span>${t[1]}</span><small>${t[2]}</small></div>`,
  )
  .join("")}</section>`;
const ribbon =
  '<div class="ribbon" aria-hidden="true"><div>' +
  Array(3)
    .fill("Design <i>✳</i> Development <i>✳</i> Motion <i>✳</i> ")
    .join("") +
  "</div></div>";
const proof = `<section class="section split">${label("Food & hospitality")}<div><h2>From first look to first order.</h2><p>At Feeka, the first choice is whether to order or visit. At Seven Guys, it’s what to put in your burger. See how the menu shapes each site.</p>${link("/work", "Explore all projects")}</div></section>`;
const questions = `<section class="section split faq"><h2>FAQ</h2><div>${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>`;
const footer = (path) =>
  `<footer class="dark">${path === "/contact" ? "" : `<div class="outro copper">${scene}<a href="/contact">Let’s talk ${arrow}</a>${cta}</div>`}<div class="foot"><nav aria-label="Footer">${links(path)}</nav><div><a href="/privacy">Privacy</a><a href="/terms">Terms</a><button id="motion">Pause motion</button></div></div><a class="end" href="/" aria-label="MhStudio home">${word}</a></footer>`;
const title = (name, desc, tag = "MhStudio", action = "") =>
  `<section class="title copper">${label(tag)}<h1>${name}</h1><p>${desc}</p>${action}</section>`;
const paragraphs = (rows) =>
  `<section class="section notes">${rows.map(([t, c]) => `<article class="split"><h2>${t}</h2><p>${c}</p></article>`).join("")}</section>`;
const specialty = (s, i) =>
  title(s.title, s.lead, "Services / 0" + (i + 1)) +
  `<div class="plate service-art">${photo(s.image, s.alt, false)}</div>` +
  paragraphs([
    ["Scope", s.copy],
    ["Deliverables", s.outputs.join("<br>")],
    [
      "How we work",
      "We agree on the brief and review a prototype with you before production. The last review covers how the work behaves across devices.",
    ],
  ]) +
  `<section class="section dark"><h2>Related work</h2>${projects.map((p) => (p.scope.includes(i) ? study(p) : "")).join("")}</section>` +
  processSection +
  questions;
const demo = (p, mode) => {
  const device = mode === "phone" ? "Mobile" : "Desktop";
  return `<button class="demo ${mode}" data-full="/${p.slug}-${mode}-full.webp" data-device="${device}" aria-label="Open full ${device} screenshot of ${p.name}" aria-haspopup="dialog"><span class="plate"><img loading="lazy" src="/${p.slug}-${mode}.webp" alt="${p.name} on ${device}"></span><span class="screen-label">${device} ${arrow}</span></button>`;
};
const viewer = (
  p,
) => `<dialog class="viewer" aria-label="${p.name} full screenshots">
 <div class="viewer-bar"><strong>${p.name}</strong><div><button data-view="Desktop">Desktop</button><button data-view="Mobile">Mobile</button></div><button class="dismiss" autofocus>Close ×</button></div>
 <div class="viewport" tabindex="0" role="region" aria-label="Full website screenshot"><p role="status"></p><img alt=""></div>
 </dialog>`;
const casePage = (p, i) =>
  title(
    p.name,
    p.title,
    "Project 0" + (i + 1) + " / " + p.industry,
    `<a class="action" href="${p.url}" target="_blank" rel="noopener noreferrer">Visit live site ${arrow}</a>`,
  ) +
  `<div style="view-transition-name:art-${p.slug}">${image(p.slug, p.alt, false)}</div>` +
  paragraphs([
    [
      "Services",

      p.scope
        .map(
          (n) =>
            `<a href="/services/${services[n].slug}">${services[n].title} ↗</a>`,
        )
        .join("<br>"),
    ],
    ["Challenge", p.brief],
    ["Direction", p.direction],
    ["Build", p.build],
  ]) +
  `<section class="section dark showcase"><div class="row"><h2>Desktop & mobile</h2><p>Open either preview to see the full page.</p></div><div class="gallery">${demo(p, "desktop")}${demo(p, "phone")}</div>${viewer(p)}</section><section class="section"><h2>Next project</h2>${study(projects[(i + 1) % projects.length])}</section>`;
const field = (name, label, type = "text", required = true) =>
  `<label>${label}<input type="${type}" name="${name}" ${required ? "required" : ""} maxlength="150" autocomplete="${name === "timeline" ? "off" : name}"></label>`;
const contact =
  title(
    "Start a project",
    "Share the essentials. We’ll use your email to discuss the next step.",
    "Project inquiry",
  ) +
  `<section class="section split">${label("Your brief")}<form action="/api/inquiries" method="post">
${field("name", "Your name")}${field("email", "Email", "email")}${field("organization", "Company (optional)", "text", false)}
<fieldset><legend>Services (choose one or more)</legend>${services.map((s) => `<label><input type="checkbox" name="service" value="${s.slug}">${s.title}</label>`).join("")}</fieldset>
<label>Project scope<textarea name="scope" required minlength="10" maxlength="4000" rows="4" placeholder="What do you want to make?"></textarea></label>
<label>Budget range (USD)<select name="budget" required>${budgets.map((b) => `<option>${b}</option>`).join("")}</select></label>${field("timeline", "Preferred timeline")}
<label>Additional details (optional)<textarea name="details" rows="3" maxlength="4000"></textarea></label>
<label hidden>Leave blank<input name="website" tabindex="-1" autocomplete="off"></label>
<p>We store these details to respond to your inquiry. <a href="/privacy">Read our privacy policy</a>.</p>
<button class="action">Send inquiry ${arrow}</button><p tabindex="-1" role="status"></p></form></section>` +
  questions;
export const pages = new Map([
  [
    "/",
    [
      "Independent digital studio",
      hero +
        intro +
        work() +
        index +
        sequence +
        philosophy +
        processSection +
        tools +
        ribbon +
        proof +
        questions,
    ],
  ],
  [
    "/about",
    [
      "About",
      title(
        "About us",
        "MhStudio is an independent digital studio working across design, development and motion.",
      ) +
        philosophy +
        paragraphs([
          [
            "Our practice",
            "We begin with a small working experiment. For this site it was the question of how to make a metal surface feel soft. That experiment shaped the lettering, the colour and the way each page opens.",
          ],
          [
            "What we value",
            "Readable type. A clear route through the page. A motion system that can be turned off without losing the story. We review these details with the same care as the opening image.",
          ],
        ]) +
        tools +
        proof,
    ],
  ],
  [
    "/work",
    [
      "Selected work",
      title("Work", "Six websites for cafés, bakeries and burger kitchens.") +
        work(true),
    ],
  ],
  [
    "/services",
    [
      "Services",
      title(
        "Services",
        "From the first type study to the last browser check.",
      ) +
        index.replace(link("/services", "Explore services"), "") +
        tools +
        processSection +
        work() +
        questions,
    ],
  ],
  [
    "/process",
    [
      "Process",
      title(
        "Process",
        "Seven stages, with a concrete decision or deliverable at each one.",
      ) +
        processSection.replace(link("/process", "Full process"), "") +
        questions,
    ],
  ],
  ["/contact", ["Contact", contact]],
  [
    "/privacy",
    [
      "Privacy",
      title("Privacy", "How the studio site handles information.") +
        paragraphs([
          [
            "Inquiries",
            "The form stores your name, email, company if provided, project details and submission time in private studio storage. We use these to review your request and communicate with you. Please leave sensitive information out.",
          ],
          [
            "Browser data",
            "Your browser remembers your motion preference and whether you have seen the opening animation. The site uses no advertising cookies. Short-lived request counts help limit spam.",
          ],
          [
            "Your choices",
            "To request access, correction or deletion, use the inquiry form with the same email address and describe your request in the scope field.",
          ],
        ]),
    ],
  ],
  [
    "/terms",
    [
      "Terms",
      title("Terms", "Using the site and starting a conversation.") +
        paragraphs([
          [
            "Studio work",
            "Project names and brand assets belong to their respective owners. Viewing the site does not grant permission to republish the artwork. Third-party software and fonts retain their own licences.",
          ],
          [
            "Project requests",
            "Sending a brief starts a discussion. Scope, fees, rights and delivery dates require a separate written agreement.",
          ],
          [
            "Site use",
            "Please use the form for genuine requests. Do not submit confidential credentials, spam or content you lack permission to share.",
          ],
        ]),
    ],
  ],
  [
    "/404",
    [
      "Page not found",
      title("404", "This page could not be found. " + link("/", "Return home")),
    ],
  ],
]);
projects.forEach((p, i) =>
  pages.set("/work/" + p.slug, [p.name, casePage(p, i)]),
);
services.forEach((s, i) =>
  pages.set("/services/" + s.slug, [s.title, specialty(s, i)]),
);
export function render(path, origin) {
  const [name, body] = pages.get(path);
  const description =
    name +
    " — MhStudio. Independent digital design, web development and motion.";
  return `<!doctype html><html lang="en"${path === "/" ? ' class="opening"' : ""}><head><meta charset="utf-8"><style>@view-transition{navigation:auto}</style><script defer src="/boot.js"></script><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name} — MhStudio</title><meta name="description" content="${description}"><link rel="canonical" href="${origin + path}"><meta property="og:title" content="${name} — MhStudio"><meta property="og:description" content="${description}"><meta property="og:image" content="${origin}/social.jpg"><meta property="og:url" content="${origin + path}"><meta property="og:type" content="website"><link rel="icon" href="/icon.svg"><link rel="preload" as="font" href="/archivo.woff2" type="font/woff2" crossorigin fetchpriority="high">${path === "/" ? '<link rel="preload" as="image" href="/copper-sm.webp" media="(max-width:760px)" fetchpriority="high"><link rel="preload" as="image" href="/copper.webp" media="(min-width:761px)" fetchpriority="high">' : ""}<link rel="stylesheet" href="/style.css"><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: "MhStudio", url: origin })}</script><script type="module" src="/app.js"></script></head><body>${path === "/" ? opening : ""}${header(path)}<main id="main">${body}</main>${footer(path)}<canvas id="trail" aria-hidden="true"></canvas><div id="cursor" aria-hidden="true"></div></body></html>`;
}
