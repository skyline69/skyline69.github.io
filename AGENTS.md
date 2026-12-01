# AGENTS.md

Guidelines for AI coding agents working in this repository.

## Project Overview

Single-page developer portfolio built with Astro 7 (static output) and vanilla TypeScript. The page is **one tall hand-drawn scene**: a tree from sky to roots. The reader scrolls down it through five sections: sky (headline), canopy (projects), trunk (stack), garden (about) and roots (contact). Content comes from Astro Content Collections.

The drawing is generated at build time by `src/lib/art/` from a seeded random source and shipped as inline SVG. No image files and no runtime drawing code for the scene itself. Client JavaScript only adds behaviour: the light switch, the hanging cards, the eye that follows the pointer, the language menu, and an optional WebGPU layer of light at dusk and night.

The page is published in English (`/`), German (`/de/`) and Turkish (`/tr/`). See Languages below.

Runtime dependencies: none besides Astro. Fonts are self-hosted through `@fontsource` packages. No UI framework, no Tailwind, no CSS preprocessor, no animation library.

## Commands

```bash
# Package manager: bun (Node 22.12+ is also required by Astro 7)
bun install
bun run dev              # Dev server (runs in the background; `bun astro dev stop` ends it)
bun run build            # Production build
bun run preview          # Preview the build

bun run check            # astro check (TypeScript, strictest)
bun run lint             # oxlint, type-aware, warnings fail
bun run format           # oxfmt (write)
bun run format:check     # oxfmt (check only)
bun test                 # Unit tests in tests/
bun run icons            # Re-render favicon.ico and the PNG icons from tools/icons.ts
bun run verify           # All of the above plus build. Must pass before work counts as done.
bun astro sync           # Regenerate .astro/ types after changing content.config.ts
```

CI (`.github/workflows/deploy.yml`) runs `bun run verify` on every push and pull request; deploys only happen when it passes.

## Project Structure

```
src/
├── pages/[...lang].astro           # Assembles the page, meta, JSON-LD, once per locale
├── pages/404.astro                 # Not found (GitHub Pages serves it for every missing path)
├── pages/sitemap.xml.ts            # One URL per locale, with hreflang alternates
├── pages/robots.txt.ts             # robots.txt: Content Signals + AI crawler rules
├── pages/index.md.ts               # The page as Markdown (for agents)
├── pages/llms.txt.ts, llms-full.txt.ts
├── layouts/Layout.astro            # <head>, fonts, OG tags, the script that picks the light
├── components/
│   ├── SceneArt.astro              # The drawing: still scene, sprites, movers
│   ├── art/Paths.astro             # One drawn layer as SVG paths
│   ├── art/Creatures.astro         # Birds, butterflies, the apple (fixed markup)
│   ├── SiteHeader.astro, LanguageSwitcher.astro, LanguageHint.astro, LightSwitch.astro
│   ├── Hero.astro, WorkSection.astro, StackSection.astro, AboutSection.astro, ContactSection.astro
│   ├── PlateChain.astro            # Hanging project cards, recursive
│   └── Doodle.astro, Icon.astro
├── content.config.ts               # Zod schemas
├── content/                        # profile, projects, tech, highlights (frontmatter only)
├── lib/
│   ├── art/                        # Build-time drawing code, pure and deterministic (tested)
│   │   ├── rng.ts                  # Seeded random numbers
│   │   ├── pen.ts                  # Strokes, dabs, fills, path output
│   │   ├── geometry.ts             # Sheet size, section heights, ground, trunk, project branch, text clearings
│   │   ├── blob.ts, shapes.ts, buildings.ts  # Foliage and clouds, branches, tree houses
│   │   ├── movers.ts               # Parts that swing on their own (leaves, vines, lanterns, flowers)
│   │   ├── sprites.ts, eye.ts      # Clouds, rotor, shoot, the eye in the cloud
│   │   ├── scene/                  # One file per part of the scene; fixtures.ts holds house and lantern positions
│   │   └── scene.ts                # Assembles everything; `getScene()` draws once per build
│   ├── client/                     # Browser code: light, hanging, pendulum (pure, tested), eye, reach, lang-menu, lang-hint
│   │   └── night/                  # WebGPU night layer: layer.ts (setup and loop), shader.ts (WGSL), points.ts (pure, tested)
│   ├── content.ts                  # Collection queries (astro:content)
│   ├── i18n.ts                     # Locales, interface copy per locale, textIn (tested)
│   ├── light.ts                    # Day, dusk, night by the clock (pure, tested)
│   ├── doodles.ts                  # Path data for project icons and seedlings
│   ├── stack.ts, seo.ts, date.ts   # Pure logic, unit tested
│   ├── discord.ts, head.ts         # Discord link card (tested); head.ts bundles it with the JSON-LD
│   ├── agents.ts                   # Pure builders for robots.txt, Markdown, llms.txt (tested)
│   └── site.ts                     # Title/description + page data shared by page and agent files
├── scripts/main.ts                 # Client entry
└── styles/
    ├── global.css                  # Tokens for the three lights, reset, shared pieces
    └── art.css                     # How the drawing is painted and how its parts move
tests/                              # bun:test suites for the pure lib modules
tools/icons.ts                      # Renders the raster icons into public/
public/                             # favicon.svg, favicon.ico, PNG icons, site.webmanifest, og.png, CNAME
```

Keep logic in `src/lib/*.ts` and keep `.astro` files thin. Oxlint only partly understands `.astro` files, so strict linting only fully covers `.ts`.

## Design Rules

- **Three jobs, one each**: ink line is structure, paint dabs are colour, solarpunk is the subject matter. No flat colour fills in the drawing; a shape is paper-coloured and painted with dabs.
- **Fonts**: Fraunces (headings, italic), Shantell Sans (body and interface), Caveat (titles of pinned notes only). All self-hosted via `@fontsource`. No Google Fonts requests.
- **No emojis** anywhere. Icons are inline SVG (`Icon.astro`, `Doodle.astro`).
- **No em dashes** and no "·" separators in visible copy. No small label lines above headings.
- **No labels on the drawing.** Easter eggs stay unexplained. Anything that would read as a glitch without a caption does not go in.
- **Colour is always there.** Nothing fades in on scroll.
- **Motion is small and plausible.** Things sway a few degrees about the point they are attached to. Every moving part needs a still state for `prefers-reduced-motion`.
- **Palette**: every colour is a token in `global.css`, defined three times: day (`:root`), dusk and night (`html[data-light]`). The drawing only uses tokens, so the light switch repaints everything. Text uses `--text` and `--soft`, links `--accent`; check contrast in all three lights when changing them.
- **Scrollbar**: styled in `global.css` as a strip of bark (`--bk2`) on paper, so it follows the light. Firefox gets the colours only.
- Astro 7 strips whitespace between elements with JSX rules. When text and an element sit on separate lines and need a space, write `{' '}`.

## The Drawing

- The sheet is 1440 by 5700 CSS pixels, 1:1. `geometry.ts` holds the numbers both the art and the client rely on. Changing a section height means changing `SECTION_HEIGHTS` and the art's y positions together.
- Text sits in **clearings**: boxes in `geometry.ts` the painters leave empty. On narrow screens the sheet slides left so the trunk stays in view, the drawing runs behind the text, and `.veil` keeps it readable.
- Depth is layer order in `scene.ts`. Each layer has a paper fill that hides what is behind it, then dabs, then ink.
- A **mover** is drawn around its own pivot and placed with a `translate`, so a plain CSS rotation swings it about that pivot. Do not use `transform-origin` or `transform-box` on SVG parts.
- Anything animated lives outside the big scene SVG (sprites, movers, creatures), so it never forces the scene to repaint.
- The project cards hang from `PROJECT_BRANCH`. `client/hanging.ts` measures where the branch passes above each top card and sets the cord length; the same module runs the pendulum physics.
- **Paper grain** is `.paper-grain`: a 220px noise tile made by an SVG filter inside a data URI (`--grain` in `global.css`, dark specks by day, light specks at night). It is static, so it needs no script and no GPU API.
- **The night layer** (`lib/client/night/`) is the one canvas on the page: a window-sized WebGPU canvas above the drawing and below the text, blended with `screen`. It draws a glow on every lit window and lantern (`lamps()` in `scene/fixtures.ts`, passed in a data attribute), fireflies and twinkling stars. It is an enhancement with **no fallback**: without WebGPU, or with reduced motion, it never starts and the plain drawing keeps its own halos and CSS fireflies. It draws no frames by day or in a hidden tab. Keep it that way: nothing the page needs may depend on it.
- Same seed, same picture. Tests check that the scene has no invalid numbers; when adding a part, keep it deterministic.

## TypeScript and Lint

- `tsconfig` extends `astro/tsconfigs/strictest` (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, ...).
- `oxlint.config.ts`: correctness, suspicious, perf and pedantic categories as errors, type-aware via `oxlint-tsgolint`. Notable rules: explicit return types, `import type`, no `any`, no non-null assertions, strict boolean expressions, no floating promises, functions up to 80 lines, files up to 300 lines.
- Annotate variables and parameters explicitly, following the existing code.
- **No `try/catch`**: use guard clauses. Handle promise failure with `.then(ok, fail)`.
- Style (enforced by oxfmt): single quotes, semicolons, trailing commas, width 100.
- Comments: `// ── Section Name ──` separators; JSDoc on exported functions and at the top of component frontmatter.

## Client Script Pattern

- One entry (`scripts/main.ts`) calls one `init…()` per feature from `lib/client/`. Each finds its elements by `data-` attribute and returns early when they are missing.
- Hooks: `data-night`, `data-page`, `data-art`, `data-hanging`, `data-hinge`, `data-eye`, `data-eye-look`, `data-reach`, `data-light-set`, `data-lang-menu`, `data-lang-hint`.
- The light is set on `<html data-light>` by an inline script in `Layout.astro` before the first paint, from the reader's clock. The rule is duplicated from `lib/light.ts`; keep the two in step. A choice made with the light switch is kept in `sessionStorage`, so it lasts for the visit.
- Check `prefers-reduced-motion` before starting script-driven motion.

## Agent Access

The site is built for crawlers and AI agents as well as people. All agent files are generated at build time from the content collections, so they never drift from the page.

- `robots.txt` (`lib/agents.ts` `buildRobotsTxt`): Cloudflare's Content Signals Policy text, `Content-Signal: search=yes, ai-input=yes, ai-train=yes` in every group, all AI crawlers in `AI_CRAWLERS` explicitly allowed, sitemap link. Change the signals in `pages/robots.txt.ts`.
- `/index.md`: the whole page as Markdown with YAML front matter. `/llms.txt` is the llmstxt.org summary, `/llms-full.txt` the Markdown body.
- `<head>` links the Markdown and llms.txt as `rel="alternate"`. JSON-LD is a WebSite + ProfilePage + Person + projects graph (`lib/seo.ts`).
- GitHub Pages cannot set headers. Markdown negotiation (`Accept: text/markdown` on `/` served from `/index.md`), the `Link` response header and `Vary: Accept` come from Cloudflare Transform Rules on the `dasguney.com` zone, not from this repo. Cloudflare's managed robots.txt must stay off, or it prepends its own signals.
- Visible-copy rules (no em dashes, first name only) apply to these files too.

## Metadata, Icons and Share Image

- `lib/site.ts` `siteMeta()` builds the site name ("Efe (skyline69)"), the page title (name plus `MESSAGES.role`) and the description, per locale. `Layout.astro` turns them into the title, description, canonical, hreflang, Open Graph (`og:type` is `profile`) and Twitter tags. The share image's alt text is `MESSAGES.shareImageAlt`.
- JSON-LD (`lib/seo.ts`): WebSite, ProfilePage (with `primaryImageOfPage`), Person (with `jobTitle`) and one SoftwareSourceCode per project.
- The two fonts of the first screen are preloaded in `Layout.astro`. Keep that list to what the headline and intro need.
- **Discord** (`lib/discord.ts`, tested): each page carries a `discord:component-embed` JSON payload in the head, which Discord turns into a card with the heading, the share image, the project list and two link buttons, in the page's language. Discord ignores payloads over 3,000 bytes, so the builder drops the project list when the card is too large and emits nothing when even that does not fit; the Open Graph tags are the fallback. Check a change with Discord's Embed Debugger at `https://discord.com/developers/embeds`. Previews are cached for about 30 minutes; add a query string such as `?v=2` to see a fresh one.
- There are two `theme-color` tags on purpose. Browsers use the first (the paper colour, updated by the light switch). Link previews that draw a coloured edge use the last (`SHARE_ACCENT`, leaf green).
- Keep `og:title` under 70 bytes and the description under 350 bytes: Discord trims beyond that.
- **Icons**: the mark is a seedling. `public/favicon.svg` is written by hand and follows the system's light or dark mode. `bun run icons` renders `favicon.ico` (16, 32, 48), `apple-touch-icon.png`, `icon-192.png` and `icon-512.png` from the same shapes in `tools/icons.ts`. Change the SVG and the script together. `public/site.webmanifest` lists the icons.
- **Share image** (`public/og.png`, 1200 by 630): a screenshot of the English page's first screen in daylight, taken by hand at exactly that window size with the nav, tools and buttons hidden, the text veil removed, the top-left cloud hidden and "dasguney.com" in place of the buttons. Retake it when the headline or the hero drawing changes; nothing regenerates it. Its size is in `SHARE_IMAGE` in `lib/site.ts`.

## Languages

- Locales live in `lib/i18n.ts` (`LOCALES`, `LOCALE_INFO`). English is the default and has no prefix; `pages/[...lang].astro` builds one page per locale.
- Interface copy (nav, buttons, headings, aria text, meta tagline) is in `MESSAGES`, one object per locale. Never hardcode visible text in components; add a key to `Messages` instead.
- Content copy is in the collections: profile, projects and highlights have a required `translations` block with `de` and `tr` versions of their text fields. `textIn()` picks the right one and never falls back to English.
- Nothing redirects by browser language or IP. When `navigator.languages` prefers a published locale other than the page's, `LanguageHint.astro` + `lib/client/lang-hint.ts` show a small panel, in the suggested language. It never returns once the reader follows it, dismisses it or picks a language in the menu (`localStorage` key `lang-choice`).
- Every locale page sets `<html lang>`, a canonical URL, hreflang alternates (plus `x-default`) and `og:locale`. The sitemap lists all three with alternates.
- Agent files (`index.md`, `llms.txt`, `llms-full.txt`) and the JSON-LD `WebSite` node stay English only.
- The copy rules (no em dashes, no "·", no emojis) apply to every language; `tests/i18n.test.ts` checks `MESSAGES`.
- Section heights are fixed, so German and Turkish copy has to fit them too. Check all three locales at phone width after changing copy.

## 404 Page

- `pages/404.astro`: the code huge and italic with a shoot growing out of it, a headline, one line and a way back. Copy lives in `MESSAGES[locale].notFound`.
- GitHub Pages serves one `404.html` for every missing path, so the HTML is English and an inline script swaps in German or Turkish copy (and the locale home link) before first paint when the path starts with `/de/` or `/tr/`.
- It is `noindex` and not in the sitemap.
- There are no 5xx pages: GitHub Pages never answers with a 5xx, and Cloudflare only serves custom 5xx pages on paid plans.

## Content Collections

All collections use the `glob` loader and frontmatter only. Filterable collections have `active` and `order`; queries in `lib/content.ts` filter by `active` and sort by `order`.

- **projects**: `visual: screenshot | icon`, `status: active | archived`, optional `note` and `siteUrl`. `tags` must match tech names exactly: the stack links tools to projects through them. A project gets its card icon from `lib/doodles.ts` by file name, or a seedling when it has none.
- **tech**: `name`, `icon` (SVG next to the file), `url`.
- **highlights**: pinned notes in the garden, optional italic `accent`.
- **profile**: singleton; `summary` supports `{age}`. Optional `contactEmail`: when set, the contact button writes a mail to it; when missing, the button leads to GitHub.

## File Naming

| Location          | Convention           | Example                  |
| ----------------- | -------------------- | ------------------------ |
| `src/components/` | PascalCase `.astro`  | `WorkSection.astro`      |
| `src/pages/`      | kebab-case           | `index.astro`            |
| `src/lib/`        | kebab or camel `.ts` | `lang-menu.ts`           |
| `src/content/`    | kebab-case `.md`     | `balatro-mod-manager.md` |
