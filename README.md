<div align="center">

# ☾ night shift

**Portfolio of [m.s.shreyas](https://github.com/Shreyas850)** — AI & ML architect, systems tinkerer, night-shift developer.

`HTML` · `CSS` · `JavaScript` · no frameworks · no build step · no trackers

</div>

![The night-shift portfolio](assets/img/preview.jpg)

A single-page portfolio built from a real snapshot of the [@Shreyas850](https://github.com/Shreyas850)
GitHub profile on **29 December 2026**: 15 public repos, 172 contributions in the last year,
14 languages, 1.56 MB of public code, and far too many Saturdays spent compiling.

## What's inside

| Section | What it does |
| --- | --- |
| **Hero** | Canvas starfield with shooting stars, parallax moon, procedural city skyline, boot sequence, typewriter roles and a live IST clock |
| **whoami** | A terminal card with the short version of me, a stats bento and the year in commits |
| **Activity** | The real 367-day contribution heatmap with month/weekday labels, hover tooltips and a weekday histogram |
| **Stack** | An animated language donut — click a language to filter the work below |
| **Work** | 12 curated repos with category filters, cursor spotlight and live demo links |
| **Rhythm & logic** | A working four-voice, eight-step Web Audio sequencer — every sound synthesised, no samples |
| **The path** | A short timeline from 2023 to now |
| **Contact** | Email, GitHub, and the rest |

**Also hiding in there:** a functional terminal (`~` or `⌘/Ctrl K`) with `whoami`, `ls`,
`open <repo>`, `stats`, `stack`, `night`, `theme`, `sound`, `secret` and more; three colour
themes remembered in `localStorage`; a Konami-code meteor shower; a late-night greeting for
fellow night people; and a custom 404 that says "you've wandered off the map."

## Run it locally

```bash
git clone https://github.com/Shreyas850/Portfolio.git
cd Portfolio
python3 -m http.server 8000
# open http://localhost:8000
```

There is nothing to install or compile — it is plain HTML, CSS and JS.

## Deploy

**GitHub Pages (free):** Settings → Pages → *Deploy from a branch* → `main` / `/ (root)`.
The site then lives at **https://shreyas850.github.io/Portfolio/**.

**Vercel / Netlify:** import the repo, framework preset **Other**, no build command,
output directory `/`.

After the first deploy, make the social card absolute in `index.html`:
`<meta property="og:image" content="https://shreyas850.github.io/Portfolio/assets/img/og.jpg">`.

## Structure

```
index.html              the whole page
404.html                "lost in the dark"
assets/css/style.css    hand-written styles + self-hosted @font-face
assets/js/data.js       GitHub snapshot (repos, languages, contributions, timeline)
assets/js/main.js       sky, heatmap, donut, filters, sequencer, terminal
assets/fonts/           Space Grotesk, JetBrains Mono, Instrument Serif (latin woff2)
assets/img/og.jpg       social card
assets/img/preview.jpg  this README's screenshot
SITE.md                 longer deploy + data-refresh notes
```

## Updating the data

Everything on the page comes from `assets/js/data.js` (`window.NIGHT_DATA`). It is a normal
object — edit the numbers by hand, or regenerate them with the GitHub CLI:

```bash
gh api users/Shreyas850
gh api "users/Shreyas850/repos?per_page=100"
gh api repos/Shreyas850/<repo>/languages
gh api graphql -f query='query { user(login:"Shreyas850") {
  contributionsCollection { totalCommitContributions
    contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } } }'
```

The heatmap expects Sunday-aligned `[date, count]` pairs; project blurbs and the timeline
live in `DATA.projects` / `DATA.timeline`.

## Craft notes

- Fully static and offline-capable — no runtime API calls, no analytics, no third-party requests.
- Fonts are self-hosted latin subsets under the SIL Open Font License (via Fontsource).
- Respects `prefers-reduced-motion`, works without JavaScript, has a skip link, keyboard
  support, a focus trap in the terminal dialog, and reports **zero axe-core WCAG 2.1 A/AA violations**.
- Verified in Chromium at 390 / 820 / 1024 / 1440 px with no console errors and no horizontal overflow.

---

<sub>Designed and coded between 1 and 4 a.m. · © 2026 m.s.shreyas · the code is here to read,
the content is mine — please don't republish it as your own.</sub>
