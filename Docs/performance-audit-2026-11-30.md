# Loading performance audit — 2026-11-30

## Root cause

The homepage client logo marquee is roughly 9,700–11,900 px below the initial viewport, yet all 60 `<Image>` elements used `loading="eager"`. In throttled production browser runs, every logo loaded before scrolling. This added roughly 30 unique image requests and hundreds of kilobytes to the initial page load. The existing hero and service images already use responsive AVIF/WebP assets, and the template previews already use Next.js image optimization.

## Exact change

- `src/app/page.tsx`: keep the first four marquee logos eager so an immediate jump shows real images; load the remaining logos lazily.
- `src/components/ui/logo-marquee-loader.tsx`: observe the marquee with a 2,500 px lead distance. When it approaches the viewport, switch the remaining logos to eager loading. Restart the marquee at its first logos and hold the animation until every logo has decoded, then resume it. This prevents the animation from moving blank image slots into view.
- No source images, compression settings, image quality values, dimensions, or responsive sources changed. The prebuild image generator reported zero new files.

## Verification

Production build and targeted ESLint passed. Measurements used local Chromium with its cache disabled. Mobile emulation was 375×812 at DPR 3, 150 ms latency, 200 KB/s download, and 4× CPU slowdown. Desktop was 1440×900 at DPR 1, 40 ms latency, 1.25 MB/s download, and normal CPU. Each result below is one run; load timings vary with system and image-cache conditions, so the transfer totals are the stronger comparison.

| Homepage, before scrolling | Baseline runs | Updated run |
| --- | ---: | ---: |
| Mobile transferred | 784 KB / 729 KB | 481 KB |
| Mobile image transfer | 472 KB / 490 KB | 241 KB |
| Desktop transferred | 564 KB / 499 KB | 394 KB |
| Desktop image transfer | 324 KB / 260 KB | 154 KB |
| Marquee logos loaded on mobile | 60 / 60 | 4 |

The mobile templates page loaded with no broken images. On the homepage, all 60 marquee elements loaded after scrolling in a 375 px viewport; the visible logos had valid natural widths and the animation resumed. At 768 px, visible logos loaded, there were no broken images, and the page had no horizontal overflow. The tablet run had 54 of 60 logos decoded after ten seconds, so the animation was still held while the remaining images finished.

Additional 375 px production checks found no broken images on Restaurant Management Systems (374 KB initial transfer), Restaurant Websites & Apps (293 KB), Contact (225 KB), or Demo (226 KB). Their first contentful paints were 2.15 s, 0.91 s, 1.04 s, and 1.34 s respectively in single throttled runs. The RMS hero image was the largest request there at 47 KB; the Websites & Apps hero was 62 KB. Contact and Demo each transferred only about 5 KB of images before scrolling.

These are local, throttled tests. Real visitor speed will vary by device, network, cache, and hosting. The change reduces initial image work while retaining the existing artwork and quality.
