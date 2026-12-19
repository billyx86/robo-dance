# ROBO.DANCE

Hilarious meme website with a high-quality dancing robot.

## Features
- Live dance stage (groove / spin / break / vibe)
- Meme forge — caption, download PNG, post to wall
- Reaction buttons + chaos meter
- Confetti and the dance stage both honour `prefers-reduced-motion`
- Wall likes toggle on/off (with `aria-pressed`), so the count can't be spam-inflated
- Local meme wall (stored in your browser)

## Run it locally
The site is a plain static app (no build step). Any static server works:

```sh
# from the repo root
python3 -m http.server 8000
# or
npx serve .
```

Then open http://localhost:8000/

## Structure
- `index.html` — markup + inline styles
- `app.js` — ES module entry point (wiring/DOM)
- `lib/chaos.js` — chaos meter logic (pure, unit-tested)
- `lib/wall.js` — meme-wall capping/seeding/quota-shrinking (pure, unit-tested)
- `lib/meme.js` — meme data tables + text wrapping (pure, unit-tested)
- `lib/motion.js` — reduced-motion helper used to suppress confetti (pure, unit-tested)
- `lib/mode.js` — token guard so a temporary mode override never stomps a user's pick (pure, unit-tested)
- `tests/` — vitest unit tests for the `lib/` modules and static markup checks (`tests/markup.test.js` covering `index.html` and `404.html`)

## Markup & Social Preview Conventions
- **Favicons:** `index.html` and `404.html` must use relative `./favicon.svg` paths (no leading `/`) so subpath hosting works.
- **Social preview (`og:image` / `twitter:image`):** `index.html` points to the committed image via `raw.githubusercontent.com`.
- **404 page:** `404.html` carries `<meta name="robots" content="noindex"/>` and a relative back-link.

## Tests
```sh
npm install
npm test
```

CI (`.github/workflows/test.yml`) runs the suite on every push and PR.
The site consists of plain static files with no CI deploy workflow (GitHub Pages is not enabled on this repository).
