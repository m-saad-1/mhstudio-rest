# Service consolidation — 2026-11-29

## Root cause

The service index, homepage, footer, and header maintained separate lists of services. KDS and dine-in table management appeared as standalone products even though their pages repeated the same order and kitchen workflow already described on the RMS page. Several other service pages repeated a broad connected-system diagram instead of explaining their own responsibility.

## Changes

- Rebuilt the RMS page around one order-to-handoff explanation, with distinct dine-in table and kitchen display sections, management oversight, and concise links to related products. The page remains server rendered and keeps zoomable screenshots.
- The previous KDS and dine-in routes now return permanent redirects to the matching RMS section anchors. Their former content is represented on the RMS page.
- The core service data is now the shared source for service cards, homepage cards, footer links, and the Services dropdown. Removed the unused duplicate `serviceCards` catalog and the service index's title-to-URL switch. The sitemap lists current product routes and omits the redirected routes.
- Tightened service boundaries: POS covers order entry and checkout; online ordering covers guest checkout; QR covers guest table ordering; delivery covers dispatch; RMS covers tables, kitchen, and operational oversight. Replaced repeated workflow diagrams on the online ordering, QR, and delivery pages with short handoffs and RMS links. Removed a generic customer-journey section from Supporting Services.
- The Services dropdown now has a two-column desktop layout, concise descriptions, current-page styling, and a calmer mobile hierarchy. Resources uses the same visual language. At 1024-1199px the Services panel anchors to its trigger so its left edge stays in view.

## Verification

TypeScript, production build, service routes, redirects, and browser rendering at mobile, tablet, and desktop widths were checked. The service pages were checked for one main heading, broken images, and horizontal overflow. The dropdown was checked for open state, link count, and viewport fit.
