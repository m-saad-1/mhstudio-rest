# Website updates — 2026-11-29

## Navigation and pricing

The shared navigation list exposed the pricing page in the header and footer, while the process and templates pages linked to it directly. Pricing was also listed in the sitemap. Those references were removed, and the route now declares `noindex` to prevent search discovery. The pricing route and visible content remain intact for direct URL access. The header now uses button-controlled menus for Services and Resources, with hover support on desktop and click and keyboard support across devices. This avoids browser-restored `details` state causing hydration warnings. Resource routes use server-rendered content.

## Forms and contact links

The contact and demo forms already submitted through EmailJS and showed success and server-error states. They now also show a visible message when browser validation rejects a field, use better field spacing and autocomplete, and render quieter placeholders. EmailJS identifiers and payload mappings were preserved. The contact, footer, and floating WhatsApp links now share `siteConfig.whatsappHref`, whose default is the number previously used by the floating button.

## Page layouts and templates

The Restaurant Websites gallery previously used a wide image above three portrait images. It now uses a responsive two-column, four-image grid with equal aspect ratios. The RMS Connected visual used several nested rows and could misalign; it now uses one desktop row and a two-column layout on smaller screens. The removed Template 2 entry is no longer in the shared portfolio data, so it also disappears from previews, case-study routes, and the sitemap; the remaining titles are sequential.

## Verification notes

TypeScript and the production build passed. All 26 linked internal routes returned HTTP 200; the removed `/case-study/template-2` route returned 404. Browser checks at 390, 768, and 1440 pixels found no horizontal overflow on the updated pages. Mobile dropdown, desktop hover, Arrow Down, Escape, and empty-form validation were checked in a browser. The three visible WhatsApp links match. Live EmailJS delivery requires a real submission and was not triggered during local verification.
