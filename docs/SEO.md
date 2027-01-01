# SEO

How Calcsss is set up for search, and what to update when something changes. Copy is written in English first, then translated into
the nine other languages.

## Pages

Every mode has its own route (English in `src/app/(en)/`, the other languages in `src/app/[locale]/`), so each one can rank for its own search:

| Route | Mode | Aimed at |
| ----- | ---- | -------- |
| `/` | Standard | "online calculator" |
| `/scientific-calculator` | Scientific | "scientific calculator" |
| `/unit-converter` | Convert | "unit converter" |
| `/currency-converter` | Currency | "currency converter" |
| `/date-calculator` | Date | "date calculator", "days between dates" |

The mode comes from the URL, so a shared link always opens the right mode.

## Languages (2.2.0)

English keeps the unprefixed URLs above. Indonesian, Chinese (Simplified), Hindi, Spanish, French, Portuguese,
Russian, Japanese and German use the same slugs under their code: `/id/unit-converter`, `/ja/date-calculator`, …
(50 pages in total). Slugs stay English so links and analytics stay comparable.

- Every page is a plain file of the static export, English without a prefix. `/en/…` redirects (308) to the unprefixed URL
  in `vercel.json`, so each page has one URL.
- No redirect from `Accept-Language`: crawlers and people always get the URL they asked for. Visitors switch
  with the language menu, which links to the same mode in the other language.
- Every page has `<html lang>` (BCP 47, e.g. `id-ID`), a self-canonical, `hreflang` alternates for all ten
  languages plus `x-default` (English), and `og:locale` with the other languages as `og:locale:alternate`.
- JSON-LD carries `inLanguage`; `WebSite` lists every language.
- Translate copy for the meaning people search for in that language (e.g. "kalkulator ilmiah", "計算機"),
  not word for word.

## Where things live

| What | File |
| ---- | ---- |
| Title, description, keywords, guide copy, FAQ per mode | `src/app/_content/locales/<code>.ts` (types and `getModeContent` in `modeContent.ts`) |
| Interface strings (buttons, labels, guide headings) | `src/app/_i18n/messages/<code>.ts` |
| Languages, URL prefixes, `hreflang` tags | `src/app/_i18n/config.ts` |
| Metadata (canonical, Open Graph, Twitter) and JSON-LD builders | `src/app/_content/seo.ts` |
| Site name, URL and author | `src/app/_utils/site.ts` |
| Site-wide defaults (`metadataBase`, robots, icons, `<html lang>`) | `src/app/_templates/site-layout/SiteLayout.tsx` |
| Sitemap / robots | `src/app/sitemap.ts`, `src/app/robots.ts` |
| Release date (sitemap `lastModified`, release badge) | `CHANGELOG.md` via `src/app/_utils/changelogFile.ts` |
| IndexNow key / submission | `public/03fd93617de2b89151bf54acf936d41c.txt`, `.github/workflows/indexnow.yml` |
| Open Graph image (1200×630, link only, no version) | `public/og-image.png` (Figma: Foundations page, "Foundations / Imagery") |
| 404 page (`noindex`, links to every tool; English in the HTML, then the URL's language) | `src/app/global-not-found.tsx` |

## What every page has

- Its own `<title>` (brand included, the layout appends nothing), description, keywords and canonical URL, in
  its language, plus `hreflang` alternates.
- Open Graph and Twitter tags sharing `public/og-image.png`.
- JSON-LD as one `@graph`: `WebApplication` and `FAQPage` on every page, `WebSite` on `/`, `BreadcrumbList`
  on the sub-pages.
- A server-rendered guide under the calculator (`ModeGuide`): one H1, intro, how-to steps, features, reference
  tables, keyboard shortcuts, FAQ (`<details>`) and links to the other tools.

## Sitemap `lastModified`

Every URL in `/sitemap.xml` carries the live release's date: `getCurrentRelease()` (`changelogFile.ts`) takes the
version from `package.json` and its date from `CHANGELOG.md`, the same source as the release badge. A build
without a release keeps the same date, so search engines only see pages as changed when a release ships.
`changeFrequency` (`daily` for Currency, `monthly` for the rest) and `priority` don't depend on it. If the version
has no changelog entry, `lastModified` is left out rather than guessed; a unit test fails in that case.

## Search Console

Verified with the meta tag `verification.google` in `SiteLayout.tsx`; keep it even after verification
succeeds, since Google re-checks it. Once verified, submit `https://calcsss.vercel.app/sitemap.xml`.

## Robots

Production allows everything and points to the sitemap. Previews (`VERCEL_ENV` other than `production`) disallow
everything, so `dev`/`staging` never compete with production (`src/app/robots.ts`, unit test in
`src/app/__tests__/sitemap.test.ts`).

## IndexNow

IndexNow tells Bing, Yandex, Seznam, Naver and the other participating engines that pages changed, so a release
is crawled within hours instead of waiting for the next visit.

- **Key**: `03fd93617de2b89151bf54acf936d41c`, served as plain text at `https://calcsss.vercel.app/03fd93617de2b89151bf54acf936d41c.txt` from
  `public/03fd93617de2b89151bf54acf936d41c.txt`. It is public by design (engines fetch it to verify the site), not a secret.
- **When it runs**: `.github/workflows/indexnow.yml` runs on `deployment_status` when Vercel reports a successful
  Production deployment (previews are skipped), and by hand through `workflow_dispatch`, from the Actions tab or a
  cloud session: `gh api -X POST repos/rahmanhp/calcsss/actions/workflows/indexnow.yml/dispatches -f ref=main`.
- **What it does**: checks the key file is live and matches, reads every `<loc>` from the production
  `/sitemap.xml` (5 modes × 10 languages), and POSTs `host`, `key`, `keyLocation` and `urlList` to
  `https://api.indexnow.org/indexnow`. HTTP 200 or 202 passes; anything else fails the run so it shows in Actions.
- **Reusing it in another project**: generate a new 32-character hex key, add `public/<key>.txt` containing only
  the key, copy the workflow and change `SITE_URL` and `INDEXNOW_KEY` under `env:`, and copy the e2e test that
  fetches the key file.
- **Changing the key**: replace the file and the workflow value together (and the key in `tests/e2e/pages.spec.ts`).

## Adding a mode or route

1. Add the mode to `src/app/_utils/modes.ts` and its pages under `src/app/(en)/` and `src/app/[locale]/`.
2. Add its copy to every file in `src/app/_content/locales/` and its name to every `messages` file; the i18n
   unit test fails until all ten match. Metadata and JSON-LD come from `seo.ts` automatically.
3. `sitemap.ts` reads `MODES` and `LOCALES`, so the new route is listed in every language; check `/sitemap.xml`.
4. Add the route to `ROUTES` in `tests/e2e/helpers.ts` so the e2e, layout and accessibility tests cover it.

## Adding a language

1. Add it to `LOCALES` and `LOCALE_DEFINITIONS` in `src/app/_i18n/config.ts` (left-to-right scripts only; RTL
   needs layout work first).
2. Add `messages/<code>.ts` and `_content/locales/<code>.ts`, and register them in `messages/index.ts` and
   `modeContent.ts`.
3. If Geist lacks the script, add a `--font-script` stack in `src/app/_foundations/index.css`.

## Checks

- `npm run test:e2e` checks every route for its title, one H1, a canonical link, JSON-LD, the sitemap, robots
  and a real 404; `tests/e2e/i18n.spec.ts` checks a translated page's `lang`, canonical and `hreflang`, the
  `/en` redirect, the language switcher and the sitemap's alternates.
- `tests/e2e/pages.spec.ts` checks the IndexNow key file is served as plain text; `src/app/__tests__/sitemap.test.ts`
  checks `lastModified` is the release date on every URL.
- After a release, check the IndexNow run in Actions is green.
- After a release, spot-check a page in Google's Rich Results Test and the Open Graph preview of a social app.
