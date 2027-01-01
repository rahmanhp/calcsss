# Development

Calcsss is a personal project with a single author, Rahman (`rahmanhp`). Every commit is authored by
Rahman. Cloud sessions are the single source of truth: development, releases, deploys and tags run only in
Claude Code cloud sessions on GitHub. A local clone is made by hand only as documentation during a pause in
development. This file is the developer guide: setup, scripts, checks, branches, release, deploy and
troubleshooting. Product requirements live in [PRD.md](PRD.md), tests in [TESTING.md](TESTING.md), and
release checklists, SEO notes and archived notes in [docs/](docs).

## Branches

```
dev ──▶ staging ──▶ main
```

| Branch    | Purpose                    | Deploys to |
| --------- | -------------------------- | ---------- |
| `dev`     | Daily work, fixes, testing | Vercel preview, only with `[preview]` in the last commit message |
| `staging` | Release candidate, reviewed by Rahman | Vercel preview |
| `main`    | Production                 | https://calcsss.vercel.app |

`dev` is the default branch, and these three are the only branches: no other branch is ever created or pushed
(a session that opens on a `claude/*` branch switches to `dev`). Every commit is authored as Rahman (`rahmanhp`);
the SessionStart hook in `.claude/settings.json` sets `user.name` / `user.email`, so check `git config user.name`
before the first commit of a session.
Develop, fix and test only on `dev`. `staging` is updated only by `checkpoint`, once `dev` is confirmed bug-free, and `main` only by
`deploy`, once Rahman has reviewed `staging`.
Fixes to a feature that has not reached production go into the pending release, not a separate patch version.

The `staging` branch must exist on the remote before first use:

```bash
git checkout -b staging
git push -u origin staging
git checkout dev
```

## Setup

Cloud sessions clone the repo fresh, with Node and Playwright's Chromium already installed. The steps below are
for setting up a machine from scratch.

```bash
nvm use        # Node version from .nvmrc
npm install    # also installs the husky Git hooks
npm run dev    # http://localhost:3000
```

For end-to-end tests, install Playwright's Chromium once:

```bash
npx playwright install chromium
```

## Scripts

| Script               | What it does |
| -------------------- | ------------ |
| `npm run dev`        | Development server |
| `npm run build`      | Production build: a static export in `out/` |
| `npm run start`      | Serves `out/` the way Vercel does (`scripts/serve-static.mjs`) |
| `npm run lint`       | ESLint (Next.js and React rules), then `scripts/check-docs.js`: every relative link in a `.md` file must open something |
| `npm run typecheck`  | TypeScript, whole project (`next typegen` first, so the route types such as `LayoutProps` exist without a build) |
| `npm test`           | Unit tests (Vitest) |
| `npm run test:watch` | Unit tests in watch mode |
| `npm run test:e2e`   | End-to-end tests (Playwright) against the production build — run `npm run build` first |
| `npm run test:e2e:critical` | Only the end-to-end tests tagged `@critical` |

## Before pushing

```bash
npm run lint && npm run typecheck && npm test
npm run build && npx playwright test <files the change touches>
```

Then check the change in the browser at 1440, 1024, 900, 768 and 375px in every mode. The e2e suite already
checks every route at those widths for horizontal scroll and the right history layout; the browser check is for
how it looks and moves.

End-to-end tests run in GitHub Actions, not in the cloud session:

| Push to | Workflow | Runs |
| ------- | -------- | ---- |
| `dev` | `ci-dev.yml` | Lint, typecheck, unit tests, build, e2e tests tagged `@critical`; skipped when only `*.md` (except `CHANGELOG.md`) or `docs/` changed |
| `staging` | `ci.yml` | The same checks with the full e2e suite |
| `main` | — | Nothing again: `deploy` pushes `main` only after the `staging` run passed and Rahman reviewed `staging` |

Before a push the session runs lint, typecheck and unit tests, plus the e2e files the change touches. Bundle commits
into one push. After a push, wait for CI; with `[preview]`, also wait for the
Vercel preview to be Ready and check the change there before calling it done.

Vercel always builds `main` and `staging`. It builds `dev` only when the message of the last commit in the push contains
`[preview]`, such as `fix: keep the menu open [preview]` (`ignoreCommand` in `vercel.json`). Use it when there is something
for Rahman to look at, or something only Vercel can show. This keeps Deployment Storage (a Hobby limit) low; CI runs either way.

Dependabot (`.github/dependabot.yml`) opens one grouped pull request a month on `dev` for npm minor and patch
updates and one for GitHub Actions; major upgrades are planned as their own task. Test each in the sandbox, then
squash-merge it.

## Commits

Conventional Commits, checked by commitlint in the husky `commit-msg` hook (`.husky/commit-msg`, rules in
`commitlint.config.mjs`): a commit with a wrong message is rejected before it is created, and so is one with Claude
attribution lines. Merge commits are skipped.
There is no `pre-commit` hook; lint and unit tests run in the cloud session before every push. The type decides the next version:

| Type | Bump | Use for |
| ---- | ---- | ------- |
| `fix:` | patch | Bug fixes users notice |
| `feat:` | minor | New features users notice |
| `feat!:` or a `BREAKING CHANGE:` footer | major | Big changes, such as a redesign |
| `chore:`, `ci:`, `docs:`, `test:`, `refactor:`, `style:` | patch | Internal work |

## Release and deploy

A release takes four steps, with a stop for Rahman's review. Follow
[docs/RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md).

1. `release`, once, after Rahman confirms `dev` is bug-free and says to release: bumps the version, commits it to `dev`.
2. `checkpoint`: merges `dev` into `staging` and waits for the full CI run.
3. Rahman reviews the staging preview. If CI or the review finds an error, fix it on `dev` and run `checkpoint` again
   (no second `release`: the fix belongs to the same version).
4. `deploy`, only after Rahman says the review found no errors: merges `staging` into `main` and ships to production.

```bash
node deploy.js build
node deploy.js push "fix:/feat:/feat!: commit message"
node deploy.js release [target-version]
node deploy.js checkpoint
node deploy.js deploy
node deploy.js preview [target-version]
```

- `CHANGELOG.md` is written by hand (user-facing language, same style as earlier entries) before `release`;
  `.versionrc.js` skips the generated changelog.
- **Always run `preview` before `release`.** `scripts/prebump.js` decides the next full version, and
  `commit-and-tag-version` always uses what it prints: its output **replaces** any `--release-as` flag. By default
  the version comes from the commits since the last tag (see [Commits](#commits)); `preview` runs the same script,
  so it shows exactly what `release` will produce.
- To force a version, pass a full version or a bump level. `deploy.js` hands it to `prebump.js` through the
  `RELEASE_AS` environment variable, the only override a real release honours:

  ```bash
  node deploy.js preview X.X.X        # or: major | minor | patch
  node deploy.js release X.X.X
  ```

- `release` stops before it changes anything unless it runs on `dev`, without open changes, and with an entry for the new
  version in `CHANGELOG.md` (`scripts/release-guard.js`). `npm run release -- X.X.X` is the same command.
- `checkpoint` merges `dev` into `staging`, pushes it and waits for the CI run of that commit
  (`scripts/wait-for-staging.js`). It never touches `main`. The wait takes several minutes, so run it in the background
  in a cloud session.
- `deploy` checks that the same CI run passed, then merges `origin/staging` into `main` with a merge commit and pushes
  it; the push to `main` triggers Vercel. It ships only what is on `staging`: newer commits on `dev` stay there, and it
  refuses to start with uncommitted changes.
- `SKIP_STAGING_CI=1` before either command skips the wait. Use it only when Actions can't run (an outage, no quota) and the full
  suite passed in the cloud session on the same commit.
- Tags come from CI: cloud sessions can't push tags, so `release` pushes only `dev`, and after `deploy` pushes
  `main` the "Tag releases" workflow (`.github/workflows/tag.yml`) tags every `chore(release): X.Y.Z` commit
  since the newest tag as `vX.Y.Z`. If it fails or a tag is missing, the cloud session re-runs it
  (`gh api -X POST repos/rahmanhp/calcsss/actions/workflows/tag.yml/dispatches -f ref=main`); tags are never made by hand.
  The same workflow gives every tag without a GitHub Release one, with that version's `CHANGELOG.md` entry as the notes
  (`scripts/github-releases.js`; `--dry-run` prints them). Existing releases are never changed by it.
  To move an existing tag to the newest `chore(release): X.Y.Z` commit (after a version reset), dispatch it with
  `-f "inputs[retag]=X.Y.Z"`. `main` content always equals `staging` right after a deploy.
- `deploy` checks the Vercel CLI login itself (`vercel whoami`). In a cloud session there is no Vercel login;
  that step fails without stopping `deploy`, and the push to `main` deploys through Vercel's Git integration.

## Environment variables (Vercel)

None are required. `VERCEL_ENV` (set by Vercel) blocks indexing of previews in `robots.txt`.

## Troubleshooting

**Vercel CLI session expired during `deploy`.** `deploy` opens `vercel login` by itself. If login fails (for
example, no network), re-run `node deploy.js deploy`. The push to `main` already triggers Vercel's
auto-deploy; `vercel --yes` failing after login is non-fatal, so re-run it only to force a CLI deploy.

**`checkpoint` or `deploy` stops because CI on `staging` failed.** `main` is unchanged. Fix it on `dev` and run
`checkpoint` again; for a
flaky test, re-run the failed job (`gh api -X POST repos/rahmanhp/calcsss/actions/runs/<run id>/rerun-failed-jobs`),
then `checkpoint`.

**`deploy` fails at `git checkout main` or later.** Nothing needs cleaning up; go back to `dev` and re-run `deploy`.

**Version came out wrong.** `prebump.js` output always wins, so `--release-as` passed straight to
`commit-and-tag-version` has no effect. Check `node deploy.js preview`, then fix the commit types (`feat!:` or
`BREAKING CHANGE:` for a major) or pass the target with `node deploy.js release X.X.X`. `prebump.js` must
print a full version number, never a bump keyword.

**`npm run lint` breaks after a TypeScript upgrade.** TypeScript is pinned to `~6.0` because
typescript-eslint (via eslint-config-next) does not support TypeScript 7 yet.

**E2E tests fail locally with "Executable doesn't exist".** Run `npx playwright install chromium`. On a machine
that already has Chromium elsewhere, point to it instead: `PLAYWRIGHT_CHROMIUM_PATH=/path/to/chrome npm run test:e2e`.

**Stale build output.** Remove `.next` and build again:

```bash
rm -rf .next          # macOS / Linux
rmdir /s /q .next     # Windows
```

## Reset version

Runs in a cloud session, only when Rahman asks for it. Cloud sessions can't push, delete or create tags (the GitHub
API refuses tag writes too), so the "Tag releases" workflow moves the tag with its `retag` input:

```bash
npm version 0.0.0 --no-git-tag-version        # only if package.json is not 0.0.0 already
# rewrite the CHANGELOG 0.0.0 entry by hand and commit it, then:
git commit --allow-empty -m "chore(release): 0.0.0"
npm run checkpoint                            # then wait for Rahman's staging review
npm run deploy
gh api -X POST repos/rahmanhp/calcsss/actions/workflows/tag.yml/dispatches -f ref=main -f "inputs[retag]=0.0.0"
```

`retag` deletes `v0.0.0` and makes it again on the newest `chore(release): 0.0.0` commit; without it the old tag
stays on the old release commit. Tags of versions above 0.0.0 are not removed by it. The release commit must come
after any change to `.github/workflows/`: GitHub refuses (403) a workflow token that tags a commit whose workflow
files differ from `dev`, so after such a change make the empty release commit again and re-run `retag`.

## Feedback (GitHub Discussions)

Feedback goes to Discussions, not Issues: `.github/ISSUE_TEMPLATE/config.yml` sends "New issue" there. Categories:
Announcements, Ideas, Bug reports, Q&A and General. They are managed by hand on GitHub (Discussions → pencil icon next
to "Categories"). The forms in `.github/DISCUSSION_TEMPLATE/` are matched by category slug and read from the default
branch (`dev`), so renaming a category means renaming its form and updating the links in `README.md` and `config.yml`.
The web app links to Discussions from the navbar (`FEEDBACK_URL` in `src/app/_utils/site.ts`).
