# ☾ night shift — portfolio site

A one-page, hand-written portfolio for **m.s.shreyas** (`@Shreyas850`), built from a real
snapshot of the GitHub profile on **2026-12-29**.

- `index.html` — the whole page
- `assets/css/style.css` — all styling (no framework, no build step)
- `assets/js/main.js` — canvas sky, heatmap, donut, filters, sequencer, terminal
- `assets/js/data.js` — the GitHub snapshot (repos, languages, contributions, timeline)
- `assets/img/og.jpg` — social card (moon + owl + skyline)
- `404.html` — a small "lost in the dark" page

## Run it locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

No dependencies, no bundler. It also works opened directly from disk.

## Deploy

**GitHub Pages** (free, already where the code lives):

1. Repo → Settings → Pages
2. Source: *Deploy from a branch* → Branch: `main` → folder: `/ (root)`
3. The site appears at `https://shreyas850.github.io/Shreyas850/`

**Vercel / Netlify:** import the repo, framework preset **Other**, no build command,
output directory `/`. Everything is static.

Once it has a URL, make the social-card path absolute in `index.html`
(`<meta property="og:image" content="https://your-domain/assets/img/og.jpg">`) so link
previews resolve, then add the site to the profile README (currently that README is the
GitSkins metro map) — e.g. a single line under the header image:

```md
[🌙 the night-shift portfolio](https://shreyas850.github.io/Shreyas850/)
```

## What's interactive

| Thing | Where |
| --- | --- |
| Terminal with real commands (`whoami`, `ls`, `open <repo>`, `stats`, `theme`, `sound`, `secret`, …) | press <kbd>~</kbd>, <kbd>⌘K</kbd> or the `>_` button |
| Generative 4-voice / 8-step sequencer (Web Audio, no samples) | section 05 |
| Live IST clock + night-progress meter | nav, hero, section 05 |
| Contribution heatmap (367 real days, hover) + weekday histogram | section 02 |
| Language donut — click a language to filter the work | section 03 |
| Project filters + cursor spotlight cards | section 04 |
| Three colour themes (moonlight / ultraviolet / teal), remembered | moon button in the nav |
| Konami code → meteor shower | anywhere outside the terminal |
| Late-night greeting for visitors after 23:00 | once per session |
| Reduced-motion, keyboard and focus support | everywhere |

## Refreshing the data

`assets/js/data.js` is a plain object (`window.NIGHT_DATA`). Update the numbers by hand,
or regenerate them with the GitHub CLI:

```bash
gh api users/Shreyas850                                   # profile numbers
gh api users/Shreyas850/repos?per_page=100                # repos + metadata
gh api repos/Shreyas850/<repo>/languages                  # byte counts
gh api graphql -f query='query { user(login:"Shreyas850") {
  contributionsCollection { totalCommitContributions
    contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } } }'
```

Project blurbs/taglines live in `DATA.projects`; the timeline lives in `DATA.timeline`.
The heatmap expects `[date, count]` pairs, Sunday-aligned (the current snapshot is).

## Notes

- All copy is based on the public profile and repos. Nothing is scraped at runtime, so the
  page works offline and has no API rate limits or trackers.
- Fonts are self-hosted in `assets/fonts` (Space Grotesk, JetBrains Mono and Instrument Serif,
  latin subsets from Fontsource, all SIL Open Font License). No third-party requests at all.
- Sound is generated in the browser and starts only on a click/keypress.
- Verified with axe-core: zero WCAG 2.1 A/AA violations, no console errors, no horizontal
  overflow at 390px, and a reduced-motion path that removes every animation.
