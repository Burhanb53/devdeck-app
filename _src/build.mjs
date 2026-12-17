// Generates the static pages of the DevDeck website.  Usage (from the site folder):  node _src/build.mjs
// Icons come from lucide (the same set the app uses). Set LUCIDE_DIR if the app source lives somewhere else.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { CATS, MODULES, SAFETY, INTEGRATIONS, FAQ, PERSONAS } from './data.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const LUCIDE = process.env.LUCIDE_DIR || path.resolve(root, '../DevDeck/node_modules/lucide-react/dist/esm/icons')
const REPO = 'Burhanb53/devdeck-app'
const SITE = 'https://burhanb53.github.io/devdeck-app/'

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
;['check', 'download', 'arrow-right', 'menu', 'x', 'sun', 'moon', 'search', 'chevron-down', 'shield-check', 'lock', 'play', 'zap', 'git-merge', 'rocket', 'octagon-alert', 'monitor', 'heart-pulse', 'eye', 'terminal', 'book-open', 'users', 'layers', 'flask-conical', 'webhook'].forEach((n) => used.add(n))
for (const n of used) await loadIcon(n)
const ic = (name, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${iconCache.get(name)}</svg>`
const GH = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"/></svg>`
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const catOf = (id) => CATS.find((c) => c.id === id)
const modOf = (id) => MODULES.find((m) => m.id === id)

// ------------------------------------------------------------------ shared chrome
const THEME_INIT = `<script>try{var t=localStorage.getItem('dd-theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}document.documentElement.classList.add('js')</script>`

function head({ title, desc, page, image = 'assets/shots/overview.png', extra = '' }) {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${page === 'index.html' ? '' : page}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}${image}">
<meta property="og:url" content="${SITE}${page === 'index.html' ? '' : page}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#07080c">
<link rel="icon" href="assets/icon.png">
<link rel="stylesheet" href="assets/app.css">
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
      <a href="index.html#solutions">Solutions</a>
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
  return `<footer>
  <div class="wrap">
    <div class="cols">
      <div><a class="brand" href="index.html"><img src="assets/icon.png" alt="" width="28" height="28">DevDeck</a><p>The desktop command center for developers and DevOps engineers. ${MODULES.length}+ tools in one fast window. Local only, no account.</p></div>
      ${col('Product', [['Features', 'features.html'], ['Solutions', 'index.html#solutions'], ['Pricing', 'index.html#pricing'], ['Download', 'download.html'], ['Changelog', 'changelog.html']])}
      ${col('Features', CATS.slice(0, 5).map((c) => [c.name, `features.html#cat-${c.id}`]))}
      ${col('Resources', [['Documentation', 'docs.html'], ['Install guide', 'docs.html#install'], ['Troubleshooting', 'docs.html#troubleshooting'], ['FAQ', 'docs.html#faq'], ['Report a problem', `https://github.com/${REPO}/issues`]])}
      ${col('Company', [['Privacy', 'privacy.html'], ['License', 'privacy.html#license'], ['GitHub', `https://github.com/${REPO}`], ['Releases', `https://github.com/${REPO}/releases`]])}
    </div>
    <div class="base"><span>&copy; <span data-year>2026</span> DevDeck. All rights reserved.</span><span>Made for developers, DevOps engineers and freelancers. Windows 10 / 11.</span></div>
  </div>
</footer>
<script src="assets/site.js"></script>
<script src="assets/fx.js"></script>
</body>
</html>
`
}

const announce = `<div class="announce"><div class="wrap"><span class="dot"></span><span>DevDeck <b data-version>1.0</b> is out: GitHub, Deployments, Kubernetes, AWS, Azure and AI on every page.</span><a href="changelog.html">See what's new &rarr;</a></div></div>`

const dlBtn = (cls = 'primary lg', label = 'Download for Windows') => `<a class="btn ${cls}" data-exe href="https://github.com/${REPO}/releases/latest">${ic('download')} ${label}</a>`

const tick = ic('check')

// ------------------------------------------------------------------ pages
function modCard(m) {
  return `<a class="mod" href="features.html#m-${m.id}"><span class="mi">${ic(m.icon)}</span><span><b>${esc(m.name)}</b><small>${esc(m.short)}</small></span></a>`
}

function home() {
  const tools = ['GitHub', 'Claude Code', 'Codex CLI', 'Gemini CLI', 'OpenAI', 'Anthropic', 'Ollama', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'Vercel', 'Netlify', 'Render', 'Cloudflare', 'Fly.io', 'Slack', 'Microsoft 365']
  const tools2 = ['Gmail', 'Jira', 'Linear', 'PagerDuty', 'Sentry', 'Prometheus', 'Grafana', 'Loki', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Opsgenie', 'Elasticsearch', 'Asana', 'Trello', 'ClickUp', 'WireGuard']
  const pill = (t) => `<span class="tool"><b>${esc(t.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase())}</b>${esc(t)}</span>`
  const tour = [
    ['Overview', 'overview.png', '<b>Start the day with what needs you.</b> Failing checks, port conflicts, overdue tasks, unread mail and your week at a glance.'],
    ['GitHub', 'github.png', '<b>Your GitHub inbox.</b> Reviews waiting on you, your open pull requests, assigned issues and notifications in one view.'],
    ['Review a PR', 'github-pr.png', '<b>Read, discuss and decide.</b> Conversation, checks and reviewers, then approve, request changes or merge with the method you choose.'],
    ['Code diff', 'github-diff.png', '<b>A real diff, with line comments.</b> Click a line number to comment right where the code is.'],
    ['Deployments', 'deployments.png', '<b>Every deploy, every host.</b> Vercel, Netlify, Render and Cloudflare in one list with redeploy and rollback.'],
    ['AI workspace', 'ai.png', '<b>Bring your own AI.</b> Claude Code, Codex, Gemini or any API key, working inside your project.'],
    ['Clients & tasks', 'clients.png', '<b>Client work without the spreadsheet.</b> Tasks, hours, servers and logins together.'],
    ['Time tracking', 'time.png', '<b>Track hours as you work.</b> A timer per client and task, weekly chart and a CSV timesheet.'],
    ['Toolbox', 'toolbox.png', '<b>24 offline tools.</b> JSON, JWT, regex, cron, hashes and more, without pasting anything into a website.']
  ]
  const explorer = CATS.map((c, i) => `<div class="panel${i === 0 ? ' on' : ''}" data-panel="x-${c.id}"><div class="explorer-grid">${MODULES.filter((m) => m.cat === c.id).map(modCard).join('')}</div></div>`).join('')
  const explorerTabs = CATS.map((c, i) => `<button type="button" data-tab="x-${c.id}"${i === 0 ? ' class="on"' : ''}>${ic(c.icon)}${c.name}</button>`).join('')
  const personaTabs = PERSONAS.map((p, i) => `<button type="button" data-tab="p-${p.id}"${i === 0 ? ' class="on"' : ''}>${ic(p.icon)}${p.label}</button>`).join('')
  const personaPanels = PERSONAS.map((p, i) => `<div class="panel split${i === 0 ? ' on' : ''}" data-panel="p-${p.id}">
      <div class="txt"><h3 style="font-size:clamp(26px,3.2vw,38px);font-weight:750">${p.title}</h3><p>${p.text}</p>
        <ul class="checks">${p.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
        <div class="mods">${p.modules.map((id) => `<a href="features.html#m-${id}">${ic(modOf(id).icon)}${modOf(id).name}</a>`).join('')}</div></div>
      <div class="frame"><img src="assets/shots/${p.shot}" alt="${p.label}: DevDeck screenshot" width="1774" height="1030" loading="lazy"></div></div>`).join('')
  const bentoIc = (n) => `<div class="fic">${ic(n)}</div>`
  const jsonld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'DevDeck', applicationCategory: 'DeveloperApplication', operatingSystem: 'Windows 10, Windows 11', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: 'Desktop command center for developers and DevOps engineers: GitHub, deployments, servers, databases, Docker, Kubernetes, AWS, Azure, monitoring, incidents, AI and client work in one app.', url: SITE })}</script>`

  return head({ title: 'DevDeck: the command center for developers and DevOps engineers', desc: `One Windows app for GitHub, deployments, servers, databases, Docker, Kubernetes, AWS, Azure, monitoring, incidents, AI and client work. ${MODULES.length}+ tools. Free, local only, no account.`, page: 'index.html', extra: jsonld }) +
    announce + nav('index.html') + `
<main id="main">
<section class="hero"><div class="wrap">
  <a class="pill" href="changelog.html"><span class="tag">New</span><span>Version <span data-version>1.0</span>: GitHub, Deployments and AI everywhere</span>${ic('arrow-right')}</a>
  <h1>The command center for <span class="grad">developers &amp; DevOps.</span></h1>
  <p class="lead">DevDeck puts your repos, pull requests, deployments, servers, databases, clusters, clouds, alerts, inbox and AI agents in one fast desktop app. Review a PR, roll back a deploy or free a port without leaving it.</p>
  <div class="cta">${dlBtn()}<a class="btn lg" href="#tour">${ic('play')} Take the tour</a></div>
  <div class="meta"><span>${tick} Free forever</span><span>${tick} Windows 10 &amp; 11</span><span>${tick} No account, no admin rights</span><span>${tick} Your data stays on your PC</span></div>
  <div class="stage fade">
    <div class="chip c1"><span class="ci">${ic('git-merge')}</span><div><b>Pull request #214 merged</b><small>squash into main</small></div></div>
    <div class="chip c2"><span class="ci">${ic('rocket')}</span><div><b>Production deploy ready</b><small>web-app, 74 s</small></div></div>
    <div class="chip c3"><span class="ci">${ic('octagon-alert')}</span><div><b>Disk 91% on web-01</b><small>alert sent to Slack</small></div></div>
    <div class="window"><div class="bar"><i></i><i></i><i></i><span>DevDeck</span></div><img src="assets/shots/overview.png" alt="DevDeck overview dashboard" width="1774" height="1030"></div>
  </div>
</div></section>

<section class="tight"><div class="wrap">
  <p class="logos-label">Works with the tools you already use</p>
  <div class="marquee"><div class="track">${tools.map(pill).join('')}</div></div>
  <div class="marquee rev"><div class="track">${tools2.map(pill).join('')}</div></div>
</div></section>

<section class="tight"><div class="wrap"><div class="stats fade">
  <div><b data-count="${MODULES.length}" data-suffix="+">${MODULES.length}+</b><span>pages and tools</span></div>
  <div><b data-count="60" data-suffix="+">60+</b><span>services you can connect</span></div>
  <div><b data-count="0">0</b><span>accounts, sign-ups or servers</span></div>
  <div><b data-count="100" data-suffix="%">100%</b><span>of your data on your PC</span></div>
</div></div></section>

<section class="divider"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">The problem</div><h2>Your dev day is split across <span class="grad">a dozen tabs and five terminals.</span></h2><p>GitHub here, the Vercel dashboard there, an SSH session, a database client, Grafana, Slack, a ticket board. DevDeck replaces the tab-hopping with one window and one search.</p></div>
  <div class="ba fade">
    <div class="col"><h3>Before</h3><p>Context switching all day.</p><div class="tabs-cloud">${['GitHub', 'Vercel', 'AWS console', 'Azure portal', 'Grafana', 'Postman', 'DB client', 'PuTTY / SSH', 'Docker Desktop', 'kubectl', 'Jira', 'PagerDuty', 'Gmail', 'Slack', 'Toggl', 'Password manager', 'JSON formatter', 'cPanel'].map((t) => `<span>${t}</span>`).join('')}</div></div>
    <div class="col after"><h3>With DevDeck</h3><p>One window, one command bar, production clearly marked.</p><div class="tabs-cloud">${['Pull requests', 'Deployments', 'Cloud health', 'Servers', 'Databases', 'Kubernetes', 'Monitoring', 'Incidents', 'Inbox', 'Slack', 'API client', 'Runbooks', 'Time tracking', 'Vault', 'Toolbox', 'AI on every page'].map((t) => `<span>${t}</span>`).join('')}</div></div>
  </div>
</div></section>

<section id="solutions" class="divider"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">Solutions</div><h2>Built for the way <span class="grad">you actually work.</span></h2><p>Pick your role. Every page is there for everyone, but these are where each of you will spend the day.</p></div>
  <div class="seg-wrap"><div class="seg" role="tablist" data-tabs="persona">${personaTabs}</div></div>
  <div data-panels="persona">${personaPanels}</div>
</div></section>

<section id="features" class="divider"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">Highlights</div><h2>Everything in one place, <span class="grad">done properly.</span></h2><p>Each page replaces a tool, a dashboard or a login you used to open separately. Pages for tools you don't use stay quiet.</p></div>
  <div class="bento">
    <div class="card w4 fade">${bentoIc('git-merge')}<span class="kicker">GitHub</span><h3>Pull requests without the browser</h3><p>Real diff with line comments, checks, reviewers, approve, request changes, merge (squash, merge, rebase), issues, releases, Actions and notifications. It uses your own gh login, so DevDeck never sees your token.</p><div class="pic"><div class="shot"><img src="assets/shots/github-pr.png" alt="GitHub pull request in DevDeck" loading="lazy" width="1774" height="1030"></div></div></div>
    <div class="card fade">${bentoIc('sparkles')}<span class="kicker">AI</span><h3>Any model, any agent</h3><p>Claude Code, Codex, Gemini, Qwen, Copilot CLI, OpenAI, Anthropic, Groq, OpenRouter, Ollama. Several accounts of each.</p><div class="minilist"><span class="pillx">Chat</span><span class="pillx">Compare</span><span class="pillx">Agents</span></div></div>
    <div class="card w3 fade">${bentoIc('rocket')}<span class="kicker">Deploy</span><h3>Every host, one list</h3><p>Vercel, Netlify, Render, Cloudflare Pages and Fly.io. Redeploy, roll back, cancel and get told when one fails. Production needs the project name typed.</p><div class="pic"><div class="shot"><img src="assets/shots/deployments.png" alt="Deployments page" loading="lazy" width="1774" height="1030"></div></div></div>
    <div class="card w3 fade">${bentoIc('server')}<span class="kicker">Servers</span><h3>Live SSH dashboards</h3><p>CPU, RAM, disks, network, processes, services and Docker on any Linux, Windows, macOS or BSD server. History for 30 days and alerts when one is in trouble. No agent to install.</p><div class="minilist"><span class="pillx">Metrics</span><span class="pillx">SFTP</span><span class="pillx">Terminal</span><span class="pillx">Speed test</span><span class="pillx">Jump host</span><span class="pillx">Alerts</span></div></div>
    <div class="card fade">${bentoIc('database')}<span class="kicker">Data</span><h3>Databases, guarded</h3><p>MySQL, PostgreSQL, MongoDB, Redis, SQLite. Read-only by default, backups, safe restore and schema compare.</p></div>
    <div class="card fade">${bentoIc('boxes')}<span class="kicker">Kubernetes</span><h3>Clusters and rollouts</h3><p>Pods, live logs across replicas, rollbacks, Helm, dry-run apply. Production clusters guarded.</p></div>
    <div class="card fade">${bentoIc('cloud')}<span class="kicker">Cloud</span><h3>AWS and Azure</h3><p>EC2, RDS, S3, Lambda, VMs, AKS, costs, Key Vault. One health grid for all of it.</p></div>
    <div class="card w3 fade">${bentoIc('octagon-alert')}<span class="kicker">Incidents &amp; monitoring</span><h3>On-call in one pane</h3><p>PagerDuty, Opsgenie, Sentry, Jira, Linear, Asana, Trello and ClickUp, plus Prometheus, Grafana, Loki and uptime checks with webhooks to Slack, Teams and Discord.</p></div>
    <div class="card w3 fade">${bentoIc('briefcase')}<span class="kicker">Client work</span><h3>Clients, tasks, time, logins</h3><p>Kanban per client, a tray timer, weekly reports and an encrypted vault for hosting, registrar and FTP logins. Domain and SSL expiry warnings before clients notice.</p></div>
  </div>
  <p class="center" style="margin-top:34px"><a class="btn lg" href="features.html">Explore all ${MODULES.length} features ${ic('arrow-right')}</a></p>
</div></section>

<section id="tour" class="divider"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">Product tour</div><h2>See it in action.</h2><p>Click a tab, or just watch.</p></div>
  <div class="tour fade">
    <div class="tour-tabs">${tour.map(([t, , cap]) => `<button type="button" data-cap="${esc(cap)}">${esc(t)}<span class="prog"></span></button>`).join('')}</div>
    <div class="tour-view">${tour.map(([t, f], i) => `<div class="tour-slide"><div class="window"><div class="bar"><i></i><i></i><i></i><span>DevDeck &middot; ${esc(t)}</span></div><img src="assets/shots/${f}" alt="DevDeck ${esc(t)}" width="1774" height="1030"${i ? ' loading="lazy"' : ''}></div></div>`).join('')}</div>
    <p class="tour-cap"></p>
  </div>
</div></section>

<section class="divider"><div class="wrap split">
  <div class="txt fade"><div class="eyebrow">AI everywhere</div><h2>Bring your own AI. <span class="grad">Use it on every page.</span></h2>
    <p>DevDeck isn't tied to one vendor. Use the coding agents you already pay for, or add a key from OpenAI, Google, Anthropic, OpenRouter, Groq, Mistral or a free local Ollama model. Then one button appears wherever it helps.</p>
    <ul class="checks"><li>Summarize an email, draft a reply, write a Slack message</li><li>Review a pull request, write release notes, issues and commit messages</li><li>Write SQL from plain words, explain logs and firing alerts, draft post-mortems</li><li>Several accounts: work and personal keys, several Claude and Codex logins</li><li>Nothing is sent until you press it; passwords and tokens are stripped first</li></ul></div>
  <div class="frame fade"><img src="assets/shots/ai.png" alt="AI workspace with engine picker" width="1774" height="1030" loading="lazy"></div>
</div></section>

<section class="divider"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">Every function</div><h2>${MODULES.length} pages. <span class="grad">Nothing hidden.</span></h2><p>Browse everything DevDeck does by area. Click any card for the full list of what it can do.</p></div>
  <div class="seg-wrap"><div class="seg" role="tablist" data-tabs="explorer">${explorerTabs}</div></div>
  <div data-panels="explorer">${explorer}</div>
  <p class="center" style="margin-top:34px"><a class="btn" href="features.html">Open the full feature catalog ${ic('arrow-right')}</a></p>
</div></section>

<section class="divider"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">A day with DevDeck</div><h2>From request to <span class="grad">deployed fix.</span></h2><p>The whole loop without leaving the window.</p></div>
  <div class="steps5 fade">
    <div class="st"><h3>A request arrives</h3><p>Add it as a task under the client with a due date. The overview shows what is due today.</p><em>Clients &amp; tasks</em></div>
    <div class="st"><h3>Start working</h3><p>Press play on the card to start the timer, open the project in your editor and start its dev server.</p><em>Time &middot; Projects &middot; Terminal</em></div>
    <div class="st"><h3>Build &amp; debug</h3><p>Query the database read-only, hit the API, read logs, free a busy port, ask an AI agent in your repo.</p><em>Databases &middot; API &middot; Logs &middot; Ports &middot; AI</em></div>
    <div class="st"><h3>Review &amp; ship</h3><p>Review and merge the PR, watch Actions, deploy, and roll back with one click if needed.</p><em>GitHub &middot; CI/CD &middot; Deployments</em></div>
    <div class="st"><h3>Watch &amp; report</h3><p>Uptime, alerts and incidents keep running from the tray. Stop the timer and send the weekly report.</p><em>Monitoring &middot; Incidents &middot; Reports</em></div>
  </div>
</div></section>

<section id="security" class="divider"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">Safety &amp; privacy</div><h2>Powerful, but <span class="grad">careful by design.</span></h2><p>DevDeck can restart a server or merge a PR, so it was built so that nothing risky ever happens by accident.</p></div>
  <div class="safe-grid">${SAFETY.map((s) => `<div class="card fade"><div class="fic">${ic(s.icon)}</div><h3>${s.title}</h3><p>${s.text}</p></div>`).join('')}</div>
  <p class="center" style="margin-top:30px"><a class="link" href="privacy.html">Read the full list of network calls ${ic('arrow-right')}</a></p>
</div></section>

<section class="divider"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">Integrations</div><h2>Connects to what <span class="grad">you already run.</span></h2><p>Through your own CLIs, tokens and logins. Each credential only goes to its own service.</p></div>
  <div class="integ">${INTEGRATIONS.map(([h, list]) => `<div class="card fade"><h3>${h}</h3><div class="minilist">${list.map((t) => `<span class="pillx">${esc(t)}</span>`).join('')}</div></div>`).join('')}</div>
</div></section>

<section id="pricing" class="divider"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">Pricing</div><h2>Simple. <span class="grad">It's free.</span></h2><p>No tiers, no seats, no usage limits, no trial that ends.</p></div>
  <div class="price-wrap fade">
    <div class="price"><span class="badge brand">DevDeck for Windows</span><div class="amt">$0<small>forever</small></div><p class="muted">For personal and commercial work.</p>
      <ul class="checks"><li>All ${MODULES.length}+ pages and every integration</li><li>Unlimited servers, databases, clusters, accounts and clients</li><li>AI buttons with your own provider or a free local model</li><li>Background monitors and Windows notifications</li><li>Free updates; your data is kept between versions</li></ul>
      ${dlBtn('primary lg', 'Download for Windows')}</div>
    <div class="price-side">
      <div class="card"><div class="fic">${ic('users')}</div><h3>For teams &amp; IT</h3><p>MSI package for Intune, Group Policy or SCCM, silent per-user install, no admin rights and no calls home. <a class="link" href="docs.html#it">Deployment guide</a></p></div>
      <div class="card"><div class="fic">${ic('lock')}</div><h3>No data collected</h3><p>There is no DevDeck backend, no account and no telemetry. You use it at your own risk, as stated in the <a class="link" href="privacy.html#license">license</a>.</p></div>
      <div class="card"><div class="fic">${ic('monitor')}</div><h3>Platform</h3><p>Windows 10 and 11 (64-bit). macOS and Linux are not available yet.</p></div>
    </div>
  </div>
</div></section>

<section id="faq" class="divider"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">FAQ</div><h2>Questions, answered.</h2></div>
  <div class="faq fade">${FAQ.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  <p class="center" style="margin-top:26px"><a class="link" href="docs.html#faq">More answers in the docs ${ic('arrow-right')}</a></p>
</div></section>

<section><div class="wrap"><div class="final fade">
  <h2>Put your whole dev day <span class="grad">in one window.</span></h2>
  <p>Free, about two minutes to set up, and nothing leaves your PC.</p>
  <div class="cta">${dlBtn()}<a class="btn lg" href="docs.html">Read the docs</a></div>
  <div class="meta" style="margin-top:20px;color:var(--faint);font-size:13.5px">Version <span data-version>1.0</span> &middot; <span data-exe-size>120 MB</span> &middot; Windows 10 &amp; 11</div>
</div></div></section>
</main>
` + footer()
}

function features() {
  const sections = CATS.map((c) => {
    const mods = MODULES.filter((m) => m.cat === c.id)
    return `<section class="f-cat" id="cat-${c.id}" data-cat="${c.id}">
      <header><div class="fic">${ic(c.icon)}</div><div><h2>${c.name}</h2><p>${esc(c.blurb)}</p></div><span class="count"><span data-n>${mods.length}</span> <span data-u>pages</span></span></header>
      <div class="mgrid">${mods.map((m) => `<article class="card fm" id="m-${m.id}" data-cat="${c.id}" data-search="${esc((m.name + ' ' + m.short + ' ' + m.long + ' ' + m.bullets.join(' ') + ' ' + (m.tags || []).join(' ')).toLowerCase())}">
        <div class="fm-head"><div class="fic">${ic(m.icon)}</div><div><h3>${esc(m.name)}</h3>${m.tags ? `<div class="tags">${m.tags.map((t) => `<span class="badge ${t === 'New' ? 'green' : 'brand'}">${t === 'AI' ? 'AI built in' : t === 'New' ? 'New in 1.0' : t}</span>`).join('')}</div>` : ''}</div></div>
        <p>${esc(m.long)}</p><ul>${m.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></article>`).join('')}</div>
    </section>`
  }).join('')
  const toc = CATS.map((c) => `<div class="h">${c.name}</div>` + MODULES.filter((m) => m.cat === c.id).map((m) => `<a href="#m-${m.id}" data-for="m-${m.id}">${esc(m.name)}</a>`).join('')).join('')
  const chips = `<button type="button" class="on" data-filter="all">All</button>` + CATS.map((c) => `<button type="button" data-filter="${c.id}">${c.name}</button>`).join('')
  return head({ title: `All ${MODULES.length} DevDeck features: every function of the app`, desc: 'The complete DevDeck feature catalog: GitHub, deployments, servers, databases, Docker, Kubernetes, AWS, Azure, monitoring, incidents, AI, inbox, Slack, client work and more.', page: 'features.html' }) +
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

function download() {
  return head({ title: 'Download DevDeck for Windows', desc: 'Download the latest DevDeck for Windows 10 and 11. Free, no account, installs without admin rights. EXE installer and MSI package for IT.', page: 'download.html' }) +
    nav('download.html') + `
<main id="main"><div class="wrap mid">
  <div class="page-head center"><div class="eyebrow">Download</div><h1>DevDeck <span class="grad" data-version data-sk>1.0</span></h1><p>Released <span data-date>recently</span>. Free for Windows 10 and 11 (64-bit). No account, no admin rights.</p></div>
  <div class="dl-grid">
    <div class="card dl recommended"><div class="file"><div class="fic">${ic('download')}</div><div><h3>Windows installer (.exe)</h3><div class="sub"><span data-exe-name>DevDeck-Setup.exe</span> &middot; <span data-exe-size>about 120 MB</span> &middot; recommended</div></div></div>
      <a class="btn primary lg" data-exe href="https://github.com/${REPO}/releases/latest">${ic('download')} Download .exe</a></div>
    <div class="card dl"><div class="file"><div class="fic">${ic('layers')}</div><div><h3>MSI package (.msi)</h3><div class="sub"><span data-msi-name>DevDeck.msi</span> &middot; <span data-msi-size>about 125 MB</span> &middot; for IT teams</div></div></div>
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
  return head({ title: 'Changelog: what is new in DevDeck', desc: 'Every DevDeck release: new features, fixes and downloads.', page: 'changelog.html' }) +
    nav('changelog.html') + `
<main id="main"><div class="wrap mid">
  <div class="page-head"><div class="eyebrow">Changelog</div><h1>What's new in <span class="grad">DevDeck</span></h1><p>New features and fixes in every version. To update, download the latest installer and run it over your current version. Your data stays.</p></div>
  <div data-changelog style="padding-bottom:90px">${sk}</div>
</div></main>
` + footer()
}

function docs() {
  const body = fs.readFileSync(path.join(here, 'content/docs-body.html'), 'utf8')
  const extra = fs.readFileSync(path.join(here, 'content/docs-extra.html'), 'utf8')
  const [exA, exB] = extra.split('<!--SPLIT-->')
  const merged = body.replace('<h2 id="github">', exA + '\n    <h2 id="github">').replace('<h2 id="safety">', exB + '\n    <h2 id="safety">')
  const toc = `<div class="h">Get started</div><a href="#install">Install</a><a href="#first-run">First run</a><a href="#shortcuts">Shortcuts</a>
    <div class="h">Manage</div><a href="#update">Update</a><a href="#uninstall">Uninstall</a><a href="#data">Your data &amp; backups</a><a href="#it">For IT teams</a>
    <div class="h">Use</div><a href="#projects">Projects &amp; terminal</a><a href="#api">API client &amp; Toolbox</a><a href="#github">GitHub</a><a href="#deployments">Deployments</a><a href="#ai-buttons">AI buttons</a><a href="#comms">Inbox, Slack &amp; Calendar</a><a href="#incidents">Incidents &amp; monitoring</a><a href="#cloud">Cloud &amp; networks</a><a href="#ai">AI tools</a><a href="#servers">Servers &amp; databases</a><a href="#k8s">Docker &amp; Kubernetes</a><a href="#runbooks">Runbooks</a><a href="#clients">Client work</a><a href="#desktop">Widgets, command bar &amp; CLI</a>
    <div class="h">Help</div><a href="#safety">Safety rules</a><a href="#troubleshooting">Troubleshooting</a><a href="#faq">FAQ</a>`
  return head({ title: 'DevDeck documentation: install, set up and use every feature', desc: 'Install DevDeck, finish setup and learn GitHub, deployments, AI, servers, databases, Kubernetes, runbooks, monitoring and safety rules.', page: 'docs.html' }) +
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
  return head({ title: 'Privacy & license: DevDeck keeps your data on your PC', desc: 'DevDeck has no backend, no account and no telemetry. The complete list of what it connects to, and the license.', page: 'privacy.html' }) +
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
  return head({ title: 'Page not found · DevDeck', desc: 'This page does not exist.', page: '404.html' }).replace(/href="assets\//g, 'href="/devdeck-app/assets/').replace(/<link rel="canonical"[^>]*>\n/, '') +
    `<main id="main" class="wrap" style="min-height:100vh;display:grid;place-items:center;text-align:center"><div>
  <div class="eyebrow">404</div><h1 style="font-size:clamp(36px,6vw,64px);font-weight:800;margin:6px 0 14px">This page <span class="grad">doesn't exist.</span></h1>
  <p class="muted" style="margin:0 0 28px">It may have moved. Try the home page or the download page.</p>
  <div class="cta"><a class="btn primary" href="/devdeck-app/">Home</a><a class="btn" href="/devdeck-app/features.html">Features</a><a class="btn" href="/devdeck-app/download.html">Download</a></div></div></main>
<script>document.documentElement.classList.add('js')</script></body></html>\n`
}

// ------------------------------------------------------------------ write
const pages = { 'index.html': home(), 'features.html': features(), 'download.html': download(), 'changelog.html': changelog(), 'docs.html': docs(), 'privacy.html': privacy(), '404.html': notFound() }
for (const [file, html] of Object.entries(pages)) {
  fs.writeFileSync(path.join(root, file), html)
  console.log('wrote', file, (html.length / 1024).toFixed(1) + ' KB')
}
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'features.html', 'download.html', 'changelog.html', 'docs.html', 'privacy.html'].map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`)
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`)
