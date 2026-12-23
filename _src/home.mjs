// The home page, written as a story: the problem (a bad morning), the day with DevDeck, the trust moment, the proof, the offer.
import { CATS, MODULES, FAQ, PERSONAS } from './data.mjs'
import { hero as heroHtml, story as storyHtml } from './visuals.mjs'
import { chaos, film, scenes, wall, vows, finale } from './cinema.mjs'

const NEW = [
  { t: 'Deploy to your own server', p: 'Backup first, then the new code, your commands and a check of the site. If the check fails, it can roll back by itself.', img: 'ship', to: 'features.html#m-ship' },
  { t: 'An agent that never sleeps', p: 'Install it on your own Linux server. It checks, alerts and backs up databases while your PC is off, and shows 30 days of history on one dashboard.', img: 'agent', to: 'features.html#m-agent' },
  { t: 'Server Doctor', p: 'The site is down? It looks over SSH and tells you what broke, why, and what to do next.', img: 'doctor', to: 'features.html#m-doctor' },
  { t: 'A real calendar', p: 'Google and Outlook side by side. Create, move and answer meetings in day, week, month or year view.', img: 'calendar', to: 'features.html#m-calendar' },
  { t: 'Hours into invoices', p: 'Unbilled time becomes a numbered invoice and a PDF. The same hour is never billed twice.', img: 'invoices', to: 'features.html#m-reports' },
  { t: 'Ready for production?', p: 'One check of your project and its site against the go-live list, with a fix for each missing item.', img: 'readiness', to: 'features.html#m-readiness' }
]

export function home(c) {
  const { SERVICES, SCATS, slug, head, nav, footer, announce, dlBtn, tick, ic, esc, modCard, REPO, SITE } = c

  const marquee1 = ['GitHub', 'GitLab', 'Bitbucket', 'Jenkins', 'Claude Code', 'Codex CLI', 'OpenAI', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'Google Cloud', 'Oracle Cloud', 'Vercel', 'Slack', 'Microsoft 365', 'Google Drive', 'Stripe']
  const marquee2 = ['Jira', 'Linear', 'PagerDuty', 'Sentry', 'Datadog', 'Grafana', 'MySQL', 'PostgreSQL', 'MongoDB', 'Supabase', 'WordPress', 'Shopify', 'cPanel', 'Portainer', 'Cloudflare', 'Zoom', 'Xero', 'WireGuard']
  const pill = (t) => `<span class="tool"><b>${esc(t.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase())}</b>${esc(t)}</span>`

  const explorer = CATS.map((cat, i) => `<div class="panel${i === 0 ? ' on' : ''}" data-panel="x-${cat.id}"><div class="explorer-grid">${MODULES.filter((m) => m.cat === cat.id).map(modCard).join('')}</div></div>`).join('')
  const explorerTabs = CATS.map((cat, i) => `<button type="button" data-tab="x-${cat.id}"${i === 0 ? ' class="on"' : ''}>${ic(cat.icon)}${cat.name}</button>`).join('')
  const jsonld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'DevDeck', applicationCategory: 'DeveloperApplication', operatingSystem: 'Windows 10, Windows 11', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: 'Desktop command center for developers and DevOps engineers: GitHub, deployments, servers, databases, Docker, Kubernetes, AWS, Azure, monitoring, incidents, AI and client work in one app.', url: SITE })}</script>`

  return head({ title: 'DevDeck: Desktop command center for developers & DevOps', desc: `One Windows app for GitHub, deployments, servers, databases, Docker, Kubernetes, AWS, Azure, monitoring, incidents, AI and client work. ${MODULES.length} tools, 200+ services. Free, local only, no account.`, page: 'index.html', extra: jsonld }) +
    announce + nav('index.html') + `
<main id="main">
${heroHtml({ ic, dlBtn, tick, REPO })}

${chaos()}

${film({ ic })}

<section class="tight logos"><div class="wrap">
  <p class="logos-label">Plugs into the tools you already use</p>
  <div class="marquee"><div class="track">${marquee1.map(pill).join('')}</div></div>
  <div class="marquee rev"><div class="track">${marquee2.map(pill).join('')}</div></div>
</div></section>

${scenes({ ic })}

<section id="new" class="divider"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">New in 1.2</div><h2>The biggest update <span class="grad">so far.</span></h2><p>Your own servers, your clients' services and your invoices are now part of the same window.</p></div>
  <div class="newg">${NEW.map((n) => `<a class="card new-c fade" href="${n.to}"><div class="new-t"><h3>${n.t}</h3><p>${n.p}</p></div><img src="assets/screens/${n.img}.webp" alt="DevDeck screen: ${n.t}" width="1400" height="880" loading="lazy"></a>`).join('')}</div>
</div></section>

<section id="integrations"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">Integrations</div><h2>${SERVICES.length} more services, <span class="grad">same buttons.</span></h2><p>Each one opens with its own tabs, details and logs. Learn one and you know them all.</p></div>
  <div class="svc-cats">${SCATS.map((c) => { const l = SERVICES.filter((s) => s.cat === c); return `<a class="card fade" href="integrations.html#cat-${slug(c)}"><b>${esc(c)}</b><small>${esc(l.slice(0, 5).map((s) => s.name.replace(/ \(.*/, '')).join(', '))}${l.length > 5 ? ` and ${l.length - 5} more` : ''}</small></a>` }).join('')}</div>
  <p class="center" style="margin-top:30px"><a class="btn" href="integrations.html">See what each one can do ${ic('arrow-right')}</a></p>
</div></section>

${storyHtml({ ic })}

${vows()}

<section id="trust"><div class="wrap split">
  <div class="txt fade"><div class="eyebrow">The trust moment</div><h2>It can restart a server. <span class="grad">So it asks first.</span></h2>
    <p>Powerful tools are only useful if you trust them at 4 pm on a Friday. DevDeck was built so that nothing risky happens by accident.</p>
    <ul class="checks"><li><span><b>Nothing is sent without a press.</b> Mail, chat, merges, deploys and deletes each need a click on that exact item.</span></li><li><span><b>Production asks twice.</b> Type the name before a rollback, a cluster change or a database write.</span></li><li><span><b>Your secrets never leave.</b> Encrypted with your Windows account, only sent to the host they belong to.</span></li></ul>
    <p style="margin-top:22px"><a class="link" href="privacy.html">See every network call DevDeck makes ${ic('arrow-right')}</a></p></div>
  <div class="dlg-stage fade"><div class="dlg">
    <div class="dlg-h"><span class="tagx prod">production</span><b>Roll back web-app?</b></div>
    <p>This puts <code>web-app</code> back to <b>v182</b> for everyone. Type the project name to confirm.</p>
    <div class="dlg-in"><em>web-app</em><i class="caret"></i></div>
    <div class="dlg-act"><span class="btnx">Cancel</span><span class="btnx merge dlg-go"><em>Roll back</em></span></div>
    <div class="dlg-ok">${ic('check')} Rolled back to v182. Uptime check passing.</div>
  </div></div>
</div></section>

<section id="solutions" class="divider"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">Made for</div><h2>Whoever carries <span class="grad">the pager, the repo or the client.</span></h2></div>
  <div class="who">${PERSONAS.map((p) => `<a class="card who-c fade" href="features.html#m-${p.modules[0]}"><div class="fic">${ic(p.icon)}</div><h3>${p.label}</h3><p>${p.title.replace(/\.$/, '')}.</p><span class="more">${p.modules.slice(0, 3).map((id) => MODULES.find((m) => m.id === id).name).join(' &middot; ')}</span></a>`).join('')}</div>
</div></section>

${wall()}

<section id="everything"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">And everything else</div><h2>${MODULES.length} pages. <span class="grad">Nothing hidden.</span></h2><p>Pick an area to see what is inside. Each card opens the full list of what it can do.</p></div>
  <div class="seg-wrap"><div class="seg" role="tablist" data-tabs="explorer">${explorerTabs}</div></div>
  <div data-panels="explorer">${explorer}</div>
  <p class="center" style="margin-top:30px"><a class="btn" href="features.html">Open the full feature catalog ${ic('arrow-right')}</a></p>
</div></section>

<section id="pricing" class="divider"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">Pricing</div><h2>The price is <span class="grad">zero.</span></h2><p>No tiers, no seats, no trial that ends.</p></div>
  <div class="price-wrap fade">
    <div class="price"><span class="badge brand">DevDeck for Windows</span><div class="amt">$0<small>forever</small></div><p class="muted">For personal and commercial work.</p>
      <ul class="checks"><li>All ${MODULES.length}+ pages and every integration</li><li>Unlimited servers, databases, clusters and clients</li><li>AI with your own provider or a free local model</li><li>Background monitors and Windows notifications</li></ul>
      ${dlBtn('primary lg', 'Download for Windows')}<p class="fine">v<span data-version>1.0.0</span> &middot; <span data-exe-size>120 MB</span> &middot; Windows 10 and 11</p></div>
    <div class="price-side">
      <div class="card"><div class="fic">${ic('users')}</div><h3>For teams and IT</h3><p>MSI for Intune, Group Policy or SCCM. Silent, per-user, no admin rights. <a class="link" href="docs.html#it">Deployment guide</a></p></div>
      <div class="card"><div class="fic">${ic('lock')}</div><h3>No data collected</h3><p>No backend, no account, no telemetry. See the <a class="link" href="privacy.html#license">license</a>.</p></div>
    </div>
  </div>
</div></section>

<section id="faq" class="divider"><div class="wrap">
  <div class="section-head center fade"><div class="eyebrow">FAQ</div><h2>Questions, answered.</h2></div>
  <div class="faq fade">${FAQ.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
</div></section>

${finale({ ic, dlBtn })}
</main>
` + footer()
}
