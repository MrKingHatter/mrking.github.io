# mrking.dk

Personal website served via [GitHub Pages](https://pages.github.com/) at **[mrking.dk](https://mrking.dk)**.

## Overview

A lightweight static site used as a web development playground — experimenting with HTML, CSS, and JavaScript.

## Structure

```
index.html      – Landing page
about.html      – About / site details
404.html        – Not-found page; redirects the old /stefy/ and /stefy2/ URLs
css/site.css    – Stylesheet for the site pages
games/engine/   – Game-agnostic canvas engine (ECS, renderer, input, scenes, tile maps, dialog, audio)
games/common/   – Small pieces shared by both Stefy games (browser gate, music toggle)
games/stefy1/   – Stefy (game 1) and its level editor (editor/)
games/stefy2/   – Stefy 2
rinato/         – Emmarinato birthday card page
italian/        – Italiano in 64 giorni: a daily Italian study planner (progress in localStorage)
CNAME           – Custom domain configuration (mrking.dk)
```

## Local Development

Serve locally (ES modules do not load over `file://`):

```bash
npx serve .
```

## Deployment

Pushing to the `main` branch automatically deploys via GitHub Pages. The custom domain is configured through the `CNAME` file and DNS settings.

## License

© 2026 MrKing
