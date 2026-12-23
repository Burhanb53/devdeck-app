// Generates the static pages of the DevDeck website.  Usage (from the site folder):  node _src/build.mjs
// Icons come from lucide (the same set the app uses). Set LUCIDE_DIR if the app source lives somewhere else.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { CATS, MODULES, SAFETY, INTEGRATIONS, FAQ, PERSONAS } from './data.mjs'
import { filmDialog } from './cinema.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
// every service of the app's Integrations page: tabs (see) and buttons (do), exported from the app
const SERVICES = JSON.parse(fs.readFileSync(path.join(here, 'integrations.json'), 'utf8'))
const SCATS = [...new Set(SERVICES.map((s) => s.cat))]
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const root = path.resolve(here, '..')
const LUCIDE = process.env.LUCIDE_DIR || path.resolve(root, '../DevDeck/node_modules/lucide-react/dist/esm/icons')
const REPO = 'Burhanb53/devdeck-app'
const SITE = 'https://devdeck.burhanb53.dev/'

// ------------------------------------------------------------------ icons
const iconCache = new Map()
async function loadIcon(name) {
  if (iconCache.has(name)) return iconCache.get(name)
  let file = path.join(LUCIDE, name + '.mjs')
  if (!fs.existsSync(file)) throw new Error('Unknown icon: ' + name)
  let src = fs.readFileSync(file, 'utf8')
  const alias = src.match(/export \{ default \} from '\.\/([\w-]+)\.mjs'/)
  if (alias) { src = fs.readFileSync(path.join(LUCIDE, alias[1] + '.mjs'), 'utf8') }
  const i = src.indexOf('[', src.indexOf('node:'))
  let depth = 0, j = i
  for (; j < src.length; j++) { if (src[j] === '[') depth++; else if (src[j] === ']' && --depth === 0) break }
  const node = new Function('return ' + src.slice(i, j + 1))()
  const inner = node.map(([tag, a]) => '<' + tag + ' ' + Object.entries(a).filter(([k]) => k !== 'key').map(([k, v]) => k + '="' + v + '"').join(' ') + '/>').join('')
  iconCache.set(name, inner)
  return inner
}
const used = new Set()
for (const m of MODULES) used.add(m.icon)
for (const c of CATS) used.add(c.icon)
for (const s of SAFETY) used.add(s.icon)
for (const p of PERSONAS) used.add(p.icon)
;['check', 'download', 'arrow-right', 'menu', 'x', 'sun', 'moon', 'search', 'chevron-down', 'shield-check', 'lock', 'play', 'zap', 'git-merge', 'rocket', 'octagon-alert', 'monitor', 'heart-pulse', 'eye', 'terminal', 'book-open', 'users', 'layers', 'flask-conical', 'webhook', 'cable'].forEach((n) => used.add(n))
for (const n of used) await loadIcon(n)
const ic = (name, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${iconCache.get(name)}</svg>`
const GH = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"/></svg>`
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const catOf = (id) => CATS.find((c) => c.id === id)
const modOf = (id) => MODULES.find((m) => m.id === id)

// ------------------------------------------------------------------ shared chrome
const THEME_INIT = `<script>try{var t=localStorage.getItem('dd-theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}document.documentElement.classList.add('js')</script>`

function head({ title, desc, page, image = 'assets/og/og-home.png', extra = '' }) {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${page === 'index.html' ? '' : page.replace('.html', '')}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="DevDeck">
<meta property="og:locale" content="en_US">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}${image}">
<meta property="og:url" content="${SITE}${page === 'index.html' ? '' : page.replace('.html', '')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${SITE}${image}">
<meta name="application-name" content="DevDeck">
<meta name="author" content="DevDeck">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#07080c">
<link rel="icon" type="image/png" href="assets/icon.png">
<link rel="apple-touch-icon" href="assets/icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="stylesheet" href="assets/app.css">
<link rel="stylesheet" href="assets/motion.css">
<link rel="preload" href="assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/cinema.css">
${THEME_INIT}
${extra}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="ambient" aria-hidden="true"><i></i><i></i><i></i></div>
`
}

function nav(active) {
  const link = (href, label) => `<a href="${href}"${active === href ? ' class="on" aria-current="page"' : ''}>${label}</a>`
  const mega = CATS.map((c) => `<a href="features.html#cat-${c.id}"><span class="mi">${ic(c.icon)}</span><span><b>${c.name}</b><small>${esc(c.blurb)}</small></span></a>`).join('')
  return `<header class="nav" id="nav">
  <div class="wrap">
    <a class="brand" href="index.html"><img src="assets/icon.png" alt="" width="28" height="28">DevDeck</a>
    <nav class="nav-links" id="nav-links" aria-label="Main">
      <div class="dd"><button type="button" aria-haspopup="true" aria-expanded="false">Product ${ic('chevron-down', 'chev')}</button>
        <div class="mega"><div class="mega-in">${mega}<a href="features.html"><span class="mi">${ic('layers')}</span><span><b>All ${MODULES.length} features</b><small>Search and browse every page of the app.</small></span></a></div></div>
      </div>
      ${link('features.html', 'Features')}
      ${link('integrations.html', 'Integrations')}
      <a href="index.html#pricing">Pricing</a>
      ${link('docs.html', 'Docs')}
      ${link('changelog.html', 'Changelog')}
      <a href="https://github.com/${REPO}" rel="noopener" class="hide-desk">GitHub</a>
      <a class="btn primary lg show-md" href="download.html">${ic('download')} Download for Windows</a>
    </nav>
    <span class="spacer"></span>
    <a class="icon-btn hide-md" href="https://github.com/${REPO}" rel="noopener" aria-label="DevDeck on GitHub">${GH}</a>
    <button class="icon-btn theme-btn" type="button" aria-label="Toggle light and dark theme">${ic('sun', 'sun')}${ic('moon', 'moon')}</button>
    <a class="btn primary sm hide-md" href="download.html">${ic('download')} Download</a>
    <button class="icon-btn menu-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links">${ic('menu')}</button>
  </div>
</header>`
}

function footer() {
  const col = (h, items) => `<div><h4>${h}</h4>${items.map(([l, u]) => `<a href="${u}">${l}</a>`).join('')}</div>`
  return `${filmDialog({ ic })}<footer>
  <div class="wrap">
    <div class="cols">
      <div><a class="brand" href="index.html"><img src="assets/icon.png" alt="" width="28" height="28">DevDeck</a><p>The desktop command center for developers and DevOps engineers. ${MODULES.length} tools and 200+ services in one fast window. Local only, no account.</p></div>
      ${col('Product', [['Features', 'features.html'], ['Integrations', 'integrations.html'], ['Solutions', 'index.html#solutions'], ['Pricing', 'index.html#pricing'], ['Download', 'download.html'], ['Changelog', 'changelog.html']])}
      ${col('Features', CATS.slice(0, 5).map((c) => [c.name, `features.html#cat-${c.id}`]))}
      ${col('Resources', [['Documentation', 'docs.html'], ['Install guide', 'docs.html#install'], ['Troubleshooting', 'docs.html#troubleshooting'], ['FAQ', 'docs.html#faq'], ['Report a problem', `https://github.com/${REPO}/issues`]])}
      ${col('Company', [['Privacy', 'privacy.html'], ['License', 'privacy.html#license'], ['GitHub', `https://github.com/${REPO}`], ['Releases', `https://github.com/${REPO}/releases`]])}
    </div>
    <div class="base"><span>&copy; <span data-year>2026</span> DevDeck. All rights reserved.</span><span>Made for developers, DevOps engineers and freelancers. Windows 10 / 11.</span></div>
  </div>
</footer>
<script src="assets/site.js"></script>
<script src="assets/fx.js"></script>
<script src="assets/motion.js"></script>
<script src="assets/cinema.js"></script>
</body>
</html>
`
}

const announce = `<div class="announce"><div class="wrap"><span class="dot"></span><span>DevDeck <b data-version>1.0</b> is out: your whole day on one screen, client reports, fixed-price jobs, graphs with history and backups on your own server.</span><a href="changelog.html">See what's new &rarr;</a></div></div>`

const dlBtn = (cls = 'primary lg', label = 'Download for Windows') => `<a class="btn ${cls}" data-exe href="https://github.com/${REPO}/releases/latest">${ic('download')} ${label}</a>`

const tick = ic('check')

// ------------------------------------------------------------------ pages
function modCard(m) {
  return `<a class="mod" href="features.html#m-${m.id}"><span class="mi">${ic(m.icon)}</span><span><b>${esc(m.name)}</b><small>${esc(m.short)}</small></span></a>`
}

import { home as homeFn } from './home.mjs'
const home = () => homeFn({ SERVICES, SCATS, slug, head, nav, footer, announce, dlBtn, tick, ic, esc, modCard, REPO, SITE })

function features() {
  const sections = CATS.map((c) => {
    const mods = MODULES.filter((m) => m.cat === c.id)
    return `<section class="f-cat" id="cat-${c.id}" data-cat="${c.id}">
      <header><div class="fic">${ic(c.icon)}</div><div><h2>${c.name}</h2><p>${esc(c.blurb)}</p></div><span class="count"><span data-n>${mods.length}</span> <span data-u>pages</span></span></header>
      <div class="mgrid">${mods.map((m) => `<article class="card fm" id="m-${m.id}" data-cat="${c.id}" data-search="${esc((m.name + ' ' + m.short + ' ' + m.long + ' ' + m.bullets.join(' ') + ' ' + (m.tags || []).join(' ')).toLowerCase())}">
        <div class="fm-head"><div class="fic">${ic(m.icon)}</div><div><h3>${esc(m.name)}</h3>${m.tags ? `<div class="tags">${m.tags.map((t) => `<span class="badge ${t === 'New' ? 'green' : 'brand'}">${t === 'AI' ? 'AI built in' : t === 'New' ? 'New' : t}</span>`).join('')}</div>` : ''}</div></div>
        <p>${esc(m.long)}</p><ul>${m.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></article>`).join('')}</div>
    </section>`
  }).join('')
  const toc = CATS.map((c) => `<div class="h">${c.name}</div>` + MODULES.filter((m) => m.cat === c.id).map((m) => `<a href="#m-${m.id}" data-for="m-${m.id}">${esc(m.name)}</a>`).join('')).join('')
  const chips = `<button type="button" class="on" data-filter="all">All</button>` + CATS.map((c) => `<button type="button" data-filter="${c.id}">${c.name}</button>`).join('')
  return head({ title: `DevDeck Features: ${MODULES.length} tools for developers and DevOps`, image: 'assets/og/og-features.png', desc: 'The complete DevDeck feature catalog: GitHub, GitLab, deployments, servers, databases, Docker, Kubernetes, clouds, monitoring, incidents, AI, mail, chat, calendar, invoices and more.', page: 'features.html' }) +
    nav('features.html') + `
<main id="main">
<div class="wrap"><div class="page-head"><div class="eyebrow">Features</div><h1>Everything DevDeck <span class="grad">can do.</span></h1><p>${MODULES.length} pages across ${CATS.length} areas. Each one replaces a tool, a dashboard or a login you used to open separately. Search, filter or just scroll.</p></div></div>
<div class="f-tools"><div class="wrap">
  <label class="search">${ic('search')}<span class="sr">Search features</span><input id="f-search" type="search" placeholder="Search, e.g. kubernetes" autocomplete="off"></label>
  <div class="chips" id="f-chips">${chips}</div>
</div></div>
<div class="wrap f-layout">
  <aside class="toc" id="f-toc" aria-label="Feature index">${toc}</aside>
  <div id="f-list">${sections}<div class="no-results" id="f-none"><b>No feature matches that search.</b><br>Try a shorter word such as "git", "cloud" or "ai".</div></div>
</div>
<section class="tight"><div class="wrap"><div class="final fade"><h2>Try it. <span class="grad">It's free.</span></h2><p>Windows 10 and 11. No account, no admin rights.</p><div class="cta">${dlBtn()}<a class="btn lg" href="docs.html">Read the docs</a></div></div></div></section>
</main>
` + footer()
}

function integrations() {
  const card = (s) => {
    const more = s.do.length > 9 ? ` and ${s.do.length - 9} more` : ''
    return `<article class="card fm svc" id="s-${s.id}" data-cat="${slug(s.cat)}" data-search="${esc((s.name + ' ' + s.cat + ' ' + s.see.join(' ') + ' ' + s.do.join(' ')).toLowerCase())}"><h3>${esc(s.name)}</h3><p><b>See</b> ${esc(s.see.join(', '))}</p><p><b>Do</b> ${s.do.length ? esc(s.do.slice(0, 9).join(', ')) + more : 'Read only'}</p></article>`
  }
  const sections = SCATS.map((c) => { const l = SERVICES.filter((s) => s.cat === c); return `<section class="f-cat" id="cat-${slug(c)}" data-cat="${slug(c)}"><header><div><h2>${esc(c)}</h2></div><span class="count"><span data-n>${l.length}</span> <span data-u data-one="service" data-many="services">services</span></span></header><div class="mgrid svc-grid">${l.map(card).join('')}</div></section>` }).join('')
  const toc = SCATS.map((c) => `<div class="h">${esc(c)}</div>` + SERVICES.filter((s) => s.cat === c).map((s) => `<a href="#s-${s.id}" data-for="s-${s.id}">${esc(s.name)}</a>`).join('')).join('')
  const chips = `<button type="button" class="on" data-filter="all">All</button>` + SCATS.map((c) => `<button type="button" data-filter="${slug(c)}">${esc(c)}</button>`).join('')
  return head({ title: 'DevDeck Integrations: 200+ services in one Windows app', image: 'assets/og/og-integrations.png', desc: 'Every service DevDeck works with: Bitbucket, Jenkins, Portainer, Stripe, Google Drive, WordPress, Datadog, Shopify and many more, with what you can see and do in each.', page: 'integrations.html' }) +
    nav('integrations.html') + `
<main id="main">
<div class="wrap"><div class="page-head"><div class="eyebrow">Integrations</div><h1>${SERVICES.length} services, <span class="grad">one way to work.</span></h1><p>Connect a service with your own key and it opens inside DevDeck with its own tabs, details, logs and buttons. This list shows what you can see and do in each one.</p></div>
  <div class="how3"><div class="card"><h3>Your key, your PC</h3><p>Keys are encrypted with your Windows account and only sent to the service they belong to.</p></div><div class="card"><h3>Changes need a press</h3><p>Lists only read. Most changes can be undone for a few minutes, and dangerous ones ask you to type the name.</p></div><div class="card"><h3>A guide for each</h3><p>The Connect window shows the steps, the link and the exact permissions to choose.</p></div></div></div>
<div class="f-tools"><div class="wrap">
  <label class="search">${ic('search')}<span class="sr">Search integrations</span><input id="f-search" type="search" placeholder="Search, e.g. invoices" autocomplete="off"></label>
  <div class="chips" id="f-chips">${chips}</div>
</div></div>
<div class="wrap f-layout">
  <aside class="toc" id="f-toc" aria-label="Service index">${toc}</aside>
  <div id="f-list">${sections}<div class="no-results" id="f-none"><b>No service matches that search.</b><br>It may have its own page: see the list below.</div></div>
</div>
<section class="tight"><div class="wrap"><div class="section-head center"><h2>With a page of their own</h2><p>These are built into DevDeck directly.</p></div><div class="integ">${INTEGRATIONS.map(([h, list]) => `<div class="card"><h3>${esc(h)}</h3><div class="minilist">${list.map((t) => `<span class="pillx">${esc(t)}</span>`).join('')}</div></div>`).join('')}</div>
  <p class="fine-note">All names and marks belong to their owners. DevDeck is not affiliated with them. What a button may do depends on the permissions of your key and your plan at that service.</p></div></section>
<section class="tight"><div class="wrap"><div class="final fade"><h2>Bring your services. <span class="grad">Keep one window.</span></h2><p>Free for Windows 10 and 11. No account.</p><div class="cta">${dlBtn()}<a class="btn lg" href="docs.html#integrations">How to connect</a></div></div></div></section>
</main>
` + footer()
}

function download() {
  return head({ title: 'Download DevDeck for Windows (free)', image: 'assets/og/og-download.png', desc: 'Download the latest DevDeck for Windows 10 and 11. Free, no account, installs without admin rights. EXE installer and MSI package for IT.', page: 'download.html' }) +
    nav('download.html') + `
<main id="main"><div class="wrap mid">
  <div class="page-head center"><div class="eyebrow">Download</div><h1>DevDeck <span class="grad" data-version data-sk>1.0</span></h1><p>Released <span data-date>recently</span>. Free for Windows 10 and 11 (64-bit). No account, no admin rights.</p></div>
  <div class="dl-grid">
    <div class="card dl recommended"><div class="file"><div class="fic">${ic('download')}</div><div><h3>Windows installer (.exe)</h3><div class="sub"><span data-exe-name>DevDeck-Setup.exe</span> &middot; <span data-exe-size>about 127 MB</span> &middot; recommended</div></div></div>
      <a class="btn primary lg" data-exe href="https://github.com/${REPO}/releases/latest">${ic('download')} Download .exe</a></div>
    <div class="card dl"><div class="file"><div class="fic">${ic('layers')}</div><div><h3>MSI package (.msi)</h3><div class="sub"><span data-msi-name>DevDeck.msi</span> &middot; <span data-msi-size>about 132 MB</span> &middot; for IT teams</div></div></div>
      <a class="btn lg" data-msi href="https://github.com/${REPO}/releases/latest">${ic('download')} Download .msi</a></div>
  </div>
  <div class="note warn" style="margin-top:20px"><b>"Windows protected your PC"?</b> That is Windows SmartScreen. It shows for new apps that are not code-signed yet. Click <b>More info</b>, then <b>Run anyway</b>. The installer only writes to your own user folder.</div>

  <h2 class="h-sec">Install in four steps</h2>
  <div class="steps4">
    <div class="step"><h3>Run the installer</h3><p>Double-click the downloaded file. Keep the suggested folder.</p></div>
    <div class="step"><h3>Allow it through SmartScreen</h3><p>Click More info, then Run anyway, if Windows asks.</p></div>
    <div class="step"><h3>Finish the 2-minute setup</h3><p>Your name, your code folder, your tools and your preferences.</p></div>
    <div class="step"><h3>Find it in the tray</h3><p>DevDeck lives near the clock. <kbd>Ctrl</kbd> <kbd>Alt</kbd> <kbd>D</kbd> shows or hides it.</p></div>
  </div>

  <h2 class="h-sec">System requirements</h2>
  <div class="card table-card"><table>
    <tr><td style="width:36%">Operating system</td><td>Windows 10 or Windows 11, 64-bit</td></tr>
    <tr><td>Disk space</td><td>About 400 MB</td></tr><tr><td>Memory</td><td>4 GB RAM or more</td></tr>
    <tr><td>Rights</td><td>A normal user account. No administrator needed.</td></tr>
    <tr><td>Optional tools</td><td>Git, Docker Desktop, kubectl, AWS CLI, Azure CLI, GitHub CLI, VS Code and AI coding agents (Claude Code, Codex, Gemini CLI...). Each page tells you if its tool is missing and can install it with winget.</td></tr>
    <tr><td>macOS / Linux</td><td>Not available yet</td></tr></table></div>

  <h2 class="h-sec">For IT teams</h2>
  <div class="card prose" style="padding:22px 26px"><p style="margin-top:0">Silent, per-user installs that need no admin rights:</p><pre><code>msiexec /i DevDeck-&lt;version&gt;.msi /qn
DevDeck-Setup-&lt;version&gt;.exe /S</code></pre><p style="margin-bottom:0">See the <a href="docs.html#it">deployment notes</a> and the <a href="privacy.html">full list of network calls</a>.</p></div>

  <h2 class="h-sec">What's new in this version</h2>
  <div class="card prose" style="padding:24px 28px" data-latest-notes><div class="sk" style="height:14px;width:70%;margin:6px 0"></div><div class="sk" style="height:14px;width:55%;margin:12px 0"></div><div class="sk" style="height:14px;width:62%;margin:12px 0"></div></div>
  <p style="margin-top:14px"><a class="link" href="changelog.html">Full changelog ${ic('arrow-right')}</a></p>

  <h2 class="h-sec">Older versions</h2>
  <p class="muted" style="margin-bottom:14px">To go back, install an older version over the current one. Your data stays.</p>
  <div class="card table-card" style="margin-bottom:96px"><table><thead><tr><th>Version</th><th>Released</th><th>Files</th><th></th></tr></thead><tbody data-older><tr><td colspan="4"><div class="sk" style="height:14px;width:60%">&nbsp;</div></td></tr></tbody></table></div>
</div></main>
` + footer()
}

function changelog() {
  const sk = `<article class="rel"><div class="side"><div class="sk" style="height:26px;width:90px">&nbsp;</div><div class="sk" style="height:14px;width:120px">&nbsp;</div></div><div class="body"><div class="sk" style="height:14px;width:80%;margin:6px 0">&nbsp;</div><div class="sk" style="height:14px;width:65%;margin:12px 0">&nbsp;</div><div class="sk" style="height:14px;width:72%;margin:12px 0">&nbsp;</div></div></article>`
  return head({ title: 'DevDeck Changelog: release notes and downloads', image: 'assets/og/og-changelog.png', desc: 'Every DevDeck release: new features, fixes and downloads.', page: 'changelog.html' }) +
    nav('changelog.html') + `
<main id="main"><div class="wrap mid">
  <div class="page-head"><div class="eyebrow">Changelog</div><h1>What's new in <span class="grad">DevDeck</span></h1><p>New features and fixes in every version. DevDeck finds updates by itself and installs them when you quit or press Restart. Your data stays.</p></div>
  <div data-changelog style="padding-bottom:90px">${sk}</div>
</div></main>
` + footer()
}

function docs() {
  const body = fs.readFileSync(path.join(here, 'content/docs-body.html'), 'utf8')
  const extra = fs.readFileSync(path.join(here, 'content/docs-extra.html'), 'utf8')
  const [exA, exB] = extra.split('<!--SPLIT-->')
  const merged = body.replace('<h2 id="github">', exA + '\n    <h2 id="github">').replace('<h2 id="safety">', exB + '\n    <h2 id="safety">')
  const toc = `<div class="h">Get started</div><a href="#install">Install</a><a href="#first-run">First run</a><a href="#whats-new">New in 1.3</a><a href="#shortcuts">Shortcuts</a>
    <div class="h">Manage</div><a href="#update">Update</a><a href="#uninstall">Uninstall</a><a href="#data">Your data &amp; backups</a><a href="#it">For IT teams</a>
    <div class="h">Use</div><a href="#projects">Projects &amp; terminal</a><a href="#api">API client &amp; Toolbox</a><a href="#github">GitHub &amp; GitLab</a><a href="#checks">Dependencies &amp; readiness</a><a href="#deployments">Deployments</a><a href="#ship">Deploy to server</a><a href="#integrations">Integrations</a><a href="#ai-buttons">AI buttons</a><a href="#ask">Ask DevDeck</a><a href="#comms">Mail, chat &amp; calendar</a><a href="#incidents">Incidents &amp; monitoring</a><a href="#agent">DevDeck Agent</a><a href="#doctor">Server Doctor</a><a href="#cloud">Cloud &amp; networks</a><a href="#ai">AI tools</a><a href="#servers">Servers &amp; databases</a><a href="#k8s">Docker &amp; Kubernetes</a><a href="#runbooks">Runbooks</a><a href="#graphs">Graphs &amp; history</a><a href="#clients">Client work &amp; invoices</a><a href="#notes">Notes &amp; docs</a><a href="#desktop">Widgets, command bar &amp; CLI</a>
    <div class="h">Help</div><a href="#safety">Safety rules</a><a href="#troubleshooting">Troubleshooting</a><a href="#faq">FAQ</a>`
  return head({ title: 'DevDeck Docs: install, set up and use every feature', image: 'assets/og/og-docs.png', desc: 'Install DevDeck, finish setup and learn integrations, the agent, deploys, GitHub, AI, servers, databases, Kubernetes, invoices, monitoring and safety rules.', page: 'docs.html' }) +
    nav('docs.html') + `
<main id="main"><div class="wrap docs">
  <aside class="toc" id="d-toc" aria-label="Documentation">${toc}</aside>
  <article class="prose"><div class="eyebrow">Documentation</div>
${merged}
  </article>
</div></main>
` + footer()
}

function privacy() {
  const body = fs.readFileSync(path.join(here, 'content/privacy-body.html'), 'utf8')
  return head({ title: 'Privacy & License: DevDeck keeps your data on your PC', image: 'assets/og/og-privacy.png', desc: 'DevDeck has no backend, no account and no telemetry. The complete list of what it connects to, and the license.', page: 'privacy.html' }) +
    nav('privacy.html') + `
<main id="main"><div class="wrap narrow">
  <div class="page-head"><div class="eyebrow">Privacy</div><h1>Your data <span class="grad">stays on your PC.</span></h1><p>DevDeck is a desktop app with no backend. We don't collect, store or see anything you put in it.</p></div>
  <article class="prose" style="padding:12px 0 96px">
${body}
  </article>
</div></main>
` + footer()
}

function notFound() {
  return head({ title: 'Page not found · DevDeck', desc: 'This page does not exist.', page: '404.html' }).replace(/href="assets\//g, 'href="/assets/').replace(/<link rel="canonical"[^>]*>\n/, '') +
    `<main id="main" class="wrap" style="min-height:100vh;display:grid;place-items:center;text-align:center"><div>
  <div class="eyebrow">404</div><h1 style="font-size:clamp(36px,6vw,64px);font-weight:800;margin:6px 0 14px">This page <span class="grad">doesn't exist.</span></h1>
  <p class="muted" style="margin:0 0 28px">It may have moved. Try the home page or the download page.</p>
  <div class="cta"><a class="btn primary" href="/">Home</a><a class="btn" href="/features.html">Features</a><a class="btn" href="/download.html">Download</a></div></div></main>
<script>document.documentElement.classList.add('js')</script></body></html>\n`
}

// ------------------------------------------------------------------ write
const pages = { 'index.html': home(), 'features.html': features(), 'integrations.html': integrations(), 'download.html': download(), 'changelog.html': changelog(), 'docs.html': docs(), 'privacy.html': privacy(), '404.html': notFound() }
for (const [file, html] of Object.entries(pages)) {
  fs.writeFileSync(path.join(root, file), html)
  console.log('wrote', file, (html.length / 1024).toFixed(1) + ' KB')
}
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'features.html', 'integrations.html', 'download.html', 'changelog.html', 'docs.html', 'privacy.html'].map((p) => p.replace('.html', '')).map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`).join('\n')}\n</urlset>\n`)
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`)
