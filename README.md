# DevDeck

One desktop app for your whole dev day: projects, Git, servers, databases, Docker, Kubernetes, AWS,
uptime, AI coding agents (Claude Code, Codex, Gemini, Qwen and more), logins and client work.
Windows 10 / 11. Free. No account. Your data stays on your PC.

**Website:** https://burhanb53.github.io/devdeck-app/
**Download:** [latest release](https://github.com/Burhanb53/devdeck-app/releases/latest)

This repository hosts the website and the installers. Report problems in
[Issues](https://github.com/Burhanb53/devdeck-app/issues).

## Editing the website
The pages are generated from `_src/data.mjs` (feature catalog, FAQ, integrations) and `_src/build.mjs` (templates).
Edit those, then run `node _src/build.mjs` to rewrite the HTML files. Docs and privacy text live in `_src/content/`.
Icons come from `lucide-react` in the DevDeck app folder (set `LUCIDE_DIR` to override). Styles: `assets/app.css`;
behaviour: `assets/fx.js` and `assets/motion.js` (animations: `assets/motion.css`, visuals: `_src/visuals.mjs`); film scenes and video player: `_src/cinema.mjs`,
`assets/cinema.css`, `assets/cinema.js`; videos, posters and captions: `assets/film/` (captions from `python _src/captions.py`); release data from the GitHub API: `assets/site.js`.
Social preview images (1200x630) are rendered from `_src/og.html` with `node _src/og.mjs` (needs Chrome).
