# SEO

How Calcsss is set up for search, and what to update when something changes. Copy stays in English.

## Pages

Every mode has its own route under `src/app/(app)/`, so each one can rank for its own search:

| Route | Mode | Aimed at |
| ----- | ---- | -------- |
| `/` | Standard | "online calculator" |
| `/scientific-calculator` | Scientific | "scientific calculator" |
| `/unit-converter` | Convert | "unit converter" |
| `/currency-converter` | Currency | "currency converter" |
| `/date-calculator` | Date | "date calculator", "days between dates" |

The mode comes from the URL, so a shared link always opens the right mode.

## Where things live

| What | File |
| ---- | ---- |
| Title, description, keywords, guide copy, FAQ per mode | `src/app/_content/modeContent.ts` |
| Metadata (canonical, Open Graph, Twitter) and JSON-LD builders | `src/app/_content/seo.ts` |
| Site name, URL and author | `src/app/_utils/site.ts` |
| Site-wide defaults (`metadataBase`, robots, icons) | `src/app/layout.tsx` |
| Sitemap / robots | `src/app/sitemap.ts`, `src/app/robots.ts` |
| Open Graph image (1200×630, link only, no version) | `public/og-image.png` (Figma: Application page, `og-image`) |
| 404 page (`noindex`, links to every tool) | `src/app/not-found.tsx` |

## What every page has

- Its own `<title>` (brand included, the layout appends nothing), description, keywords and canonical URL.
- Open Graph and Twitter tags sharing `public/og-image.png`.
- JSON-LD as one `@graph`: `WebApplication` and `FAQPage` on every page, `WebSite` on `/`, `BreadcrumbList`
  on the sub-pages.
- A server-rendered guide under the calculator (`ModeGuide`): one H1, intro, how-to steps, features, reference
  tables, keyboard shortcuts, FAQ (`<details>`) and links to the other tools.

## Adding a mode or route

1. Add the mode to `src/app/_utils/modes.ts` and its page under `src/app/(app)/`.
2. Add its copy to `modeContent.ts`; metadata and JSON-LD come from `seo.ts` automatically.
3. `sitemap.ts` reads `MODES`, so the new route is listed; check `/sitemap.xml`.
4. Add the route to `ROUTES` in `tests/e2e/helpers.ts` so the e2e, layout and accessibility tests cover it.

## Checks

- `npm run test:e2e` checks every route for its title, one H1, a canonical link, JSON-LD, the sitemap, robots
  and a real 404.
- After a release, spot-check a page in Google's Rich Results Test and the Open Graph preview of a social app.
