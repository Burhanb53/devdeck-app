// Animated product visuals for the home page. Pure HTML/CSS/SVG, driven by assets/motion.css and assets/fx.js.
// Everything shown here is illustrative sample data, not real customer data.

const words = (t, start = 0) => t.split(' ').map((w, i) => `<span class="w"><i style="--i:${i + start}">${w}</i></span>`).join(' ')

export function hero({ ic, dlBtn, tick, REPO }) {
  return `<section class="hero"><div class="wrap">
  <a class="pill rise" style="--d:.05s" href="changelog.html"><span class="tag">v<span data-version>1.0.0</span></span><span>GitHub, Deployments and AI on every page</span>${ic('arrow-right')}</a>
  <h1 aria-label="Run your entire dev day from one window.">${words('Run your entire dev day')}<br>${words('from', 5)} <span class="w acc"><i style="--i:6">one</i></span> <span class="w acc"><i style="--i:7">window.</i></span></h1>
  <p class="lead rise" style="--d:.7s">DevDeck is the desktop command center for developers and DevOps engineers. Pull requests, deployments, servers, databases, clusters, clouds, alerts and AI agents, in one fast Windows app that keeps your data on your PC.</p>
  <div class="cta rise" style="--d:.85s">${dlBtn()}<a class="btn lg" href="#story">${ic('play')} See how it works</a></div>
  <div class="meta rise" style="--d:1s"><span>${tick} Free, no account</span><span>${tick} No admin rights</span><span>${tick} Nothing leaves your PC</span></div>
  <div class="deck-wrap rise" style="--d:1.1s">
    <div class="deck beam">
      <div class="bar"><i></i><i></i><i></i><span>DevDeck</span></div>
      <div class="deck-body">
        <img src="assets/shots/overview.png" alt="DevDeck overview dashboard" width="1774" height="1030">
        <div class="deck-dim"></div>
        <div class="cmdk" id="cmdk" aria-label="Command bar demo">
          <div class="cmdk-in">${ic('search')}<span class="typed" id="cmdk-typed"></span><span class="caret"></span><kbd>Ctrl</kbd><kbd>Alt</kbd><kbd>Space</kbd></div>
          <ul class="cmdk-res" id="cmdk-res"></ul>
          <div class="cmdk-foot"><span id="cmdk-done"></span><em>Enter to run &middot; Esc to close</em></div>
        </div>
        <div class="toasts" aria-hidden="true">
          <div class="toast t1"><i class="dot warn"></i><div><b>Docker</b><small>api-1 stopped unexpectedly</small></div></div>
          <div class="toast t2"><i class="dot ok"></i><div><b>Uptime</b><small>shop.example.com is back up</small></div></div>
        </div>
      </div>
    </div>
  </div>
</div></section>`
}

// ---------------------------------------------------------------- story (scroll-pinned) visuals
function vPR(ic) {
  return `<div class="vis v-pr">
  <div class="v-head"><b>#214 Add tax calculation to invoice totals</b><span class="tagx ok">open</span></div>
  <div class="v-sub">acme-labs/web-app &middot; feature/invoice-tax into main &middot; <u class="plus">+23</u> <u class="minus">-2</u></div>
  <div class="diff">
    <div class="dl ctx" style="--k:0"><s>41</s><code>  const subtotal = sum(items)</code></div>
    <div class="dl del" style="--k:1"><s>42</s><code>- return subtotal</code></div>
    <div class="dl add" style="--k:2"><s>42</s><code>+ const tax = round(subtotal * rate)</code></div>
    <div class="dl add" style="--k:3"><s>43</s><code>+ return subtotal + tax</code></div>
    <div class="cmt" style="--k:4"><b>maria-codes</b> Looks good. Can we cover the zero-tax case?</div>
  </div>
  <div class="chk-row">
    <span class="chk" style="--k:0"><i class="run"></i><i class="okk">${ic('check')}</i>lint</span>
    <span class="chk" style="--k:1"><i class="run"></i><i class="okk">${ic('check')}</i>tests</span>
    <span class="chk" style="--k:2"><i class="run"></i><i class="okk">${ic('check')}</i>build</span>
  </div>
  <div class="v-actions"><span class="btnx">Request changes</span><span class="btnx">Approve</span><span class="btnx merge"><em>Squash and merge</em><em class="done">${ic('check')} Merged into main</em></span></div>
</div>`
}
function vDep(ic) {
  return `<div class="vis v-dep">
  <div class="v-head"><b>web-app</b><span class="tagx prod">production</span><span class="v-dim">main &middot; 3f9a21c</span></div>
  <div class="pipe"><div class="pipe-line"><i></i></div>
    <div class="ps" style="--k:0"><b></b>Queued</div><div class="ps" style="--k:1"><b></b>Build</div><div class="ps" style="--k:2"><b></b>Deploy</div><div class="ps" style="--k:3"><b></b>Ready</div></div>
  <div class="dep-list">
    <div class="dr" style="--k:0"><span class="st ok">Ready</span><b>v183</b><span class="v-dim">74 s &middot; just now</span><span class="live">Live</span></div>
    <div class="dr" style="--k:1"><span class="st ok">Ready</span><b>v182</b><span class="v-dim">69 s &middot; 3 h ago</span><span class="btnx sm">Roll back</span></div>
    <div class="dr" style="--k:2"><span class="st bad">Failed</span><b>v181</b><span class="v-dim">build error &middot; 1 d ago</span><span class="btnx sm">Logs</span></div>
  </div>
  <div class="confirm"><span>Production change. Type the project name to confirm:</span><code><em>web-app</em></code></div>
</div>`
}
function vSrv() {
  const g = (label, to, unit, d, cls) => `<div class="gauge ${cls || ''}"><div class="g-top"><span>${label}</span><b><i data-to="${to}">0</i>${unit}</b></div><svg viewBox="0 0 100 36" preserveAspectRatio="none"><path class="area" d="${d} L100 36 L0 36 Z"/><path class="ln" pathLength="1" d="${d}"/></svg></div>`
  return `<div class="vis v-srv">
  <div class="v-head"><b>web-01</b><span class="tagx prod">production</span><span class="v-dim">Ubuntu 22.04 &middot; up 41 d</span></div>
  <div class="gauges">
    ${g('CPU', 38, '%', 'M0 26 L10 22 L20 25 L30 14 L40 18 L50 9 L60 16 L70 12 L80 20 L90 10 L100 15')}
    ${g('Memory', 71, '%', 'M0 22 L12 21 L24 19 L36 20 L48 16 L60 17 L72 13 L84 14 L100 10')}
    ${g('Disk', 91, '%', 'M0 30 L20 28 L40 24 L60 19 L80 12 L100 5', 'hot')}
  </div>
  <div class="srv-meta"><span>Net <b>12 Mb/s</b> down</span><span>Load <b>0.84</b></span><span>Ports <b>4</b> public</span></div>
  <div class="alert"><i class="dot warn"></i><div><b>Disk 91% on web-01</b><small>Alert sent to Slack and Windows</small></div></div>
</div>`
}
function vAI(ic) {
  return `<div class="vis v-ai">
  <div class="msg user">Why is checkout.test.ts failing on CI?</div>
  <div class="msg bot">
    <div class="prov">${ic('shield-check')} Ollama &middot; local &middot; secrets stripped first</div>
    <p class="tl" style="--k:0"><span>The test expects tax rounded to cents,</span></p>
    <p class="tl" style="--k:1"><span>but round() returns a float for 0.075.</span></p>
    <p class="tl" style="--k:2"><span>Use Math.round(x * 100) / 100 in tax().</span></p>
    <div class="msg-actions"><span class="btnx sm">Copy</span><span class="btnx sm">Comment on PR</span></div>
  </div>
</div>`
}

export function story({ ic }) {
  const steps = [
    { t: 'Review and merge without the browser', p: 'Open the pull request, read the real diff, comment on a line, watch the checks and merge with the method you choose. It uses your own gh login, so DevDeck never sees a token.', b: ['Approve, request changes, squash / merge / rebase', 'Issues, releases, Actions runs and notifications', 'AI review of the diff on request'], v: vPR(ic) },
    { t: 'Ship it, and take it back in one click', p: 'Vercel, Netlify, Render, Cloudflare Pages and Fly.io in a single list. Redeploy, roll back or cancel. Production always asks you to type the project name first.', b: ['Alert when a deploy fails', 'Environment variable names only, never values', 'Runbooks for the multi-step releases'], v: vDep(ic) },
    { t: 'Know about the problem before the client does', p: 'Live CPU, memory, disk and network for any server over SSH, with 30 days of history and alerts in the background. Uptime, certificates, Prometheus and incidents sit beside it.', b: ['No agent to install on the server', 'Windows toasts plus Slack, Teams or Discord webhooks', 'Servers, databases, clusters and clouds in one grid'], v: vSrv() },
    { t: 'AI where you are already working', p: 'Bring your own model or coding agent. One button on every page explains logs, drafts replies and writes SQL. It strips secrets first and shows which provider gets the text.', b: ['Claude, Codex, Gemini, OpenAI, Ollama and more', 'Several accounts of each', 'Nothing is sent until you press it'], v: vAI(ic) }
  ]
  return `<section id="story" class="story-sec"><div class="wrap">
  <div class="section-head fade"><div class="eyebrow">01 &middot; One window</div><h2>Four jobs you do every day. <span class="grad">One place to do them.</span></h2></div>
  <div class="story">
    <div class="story-steps">${steps.map((s, i) => `<article class="s-step${i === 0 ? ' active' : ''}" data-i="${i}">
      <span class="s-num">0${i + 1}</span><h3>${s.t}</h3><p>${s.p}</p>
      <ul class="checks">${s.b.map((x) => `<li>${x}</li>`).join('')}</ul>
      <div class="vis-mob"><div class="frame-x">${s.v}</div></div></article>`).join('')}</div>
    <div class="story-stage" aria-hidden="true"><div class="stage-frame beam"><div class="bar"><i></i><i></i><i></i><span id="stage-title">GitHub</span></div>
      <div class="stage-body">${steps.map((s, i) => `<div class="stage-vis${i === 0 ? ' on' : ''}" data-i="${i}">${s.v}</div>`).join('')}</div>
      <div class="stage-dots">${steps.map((_, i) => `<i${i === 0 ? ' class="on"' : ''}></i>`).join('')}</div></div></div>
  </div>
</div></section>`
}

// ---------------------------------------------------------------- animated bento
export function bento({ ic }) {
  const pods = Array.from({ length: 30 }, (_, i) => `<i style="--d:${((i * 37) % 17) / 3}s"${i === 7 || i === 19 ? ' class="x"' : ''}></i>`).join('')
  const bars = Array.from({ length: 40 }, (_, i) => `<i style="--h:${70 + ((i * 53) % 30)}%;--d:${i * 40}ms"${i === 27 ? ' class="bad"' : ''}></i>`).join('')
  const prov = ['OpenAI', 'Anthropic', 'Gemini', 'Claude Code', 'Codex', 'Ollama', 'Groq', 'OpenRouter']
  const cost = [['Jul', 38, 22], ['Aug', 46, 25], ['Sep', 52, 31], ['Oct', 48, 28], ['Nov', 61, 33], ['Dec', 57, 30]]
  return `<div class="bento">
    <div class="card tilt w4 fade"><span class="kicker">GitHub</span><h3>Pull requests, issues and Actions</h3><p>Review a real diff with line comments, merge, cut releases, re-run workflows and clear notifications.</p><div class="pic"><div class="shot"><img src="assets/shots/github-pr.png" alt="GitHub pull request in DevDeck" loading="lazy" width="1774" height="1030"></div></div></div>
    <div class="card tilt fade"><span class="kicker">Kubernetes</span><h3>Pods at a glance</h3><p>Rollouts, live logs across replicas, Helm and dry-run apply. Production guarded.</p><div class="viz pods" aria-hidden="true">${pods}</div></div>
    <div class="card tilt fade"><span class="kicker">Uptime &amp; SSL</span><h3>Down before they notice</h3><p>Checks, response times and certificate expiry, with webhooks to Slack, Teams and Discord.</p><div class="viz uptime" aria-hidden="true">${bars}</div><div class="viz-foot"><b>99.94%</b><span>last 40 checks</span></div></div>
    <div class="card tilt fade"><span class="kicker">Databases</span><h3>Query, safely</h3><p>MySQL, Postgres, MongoDB, Redis, SQLite. Read-only by default.</p>
      <div class="viz query" aria-hidden="true"><div class="qline"><span>SELECT client, total</span></div><div class="qline"><span>FROM invoices WHERE overdue</span></div>
        <div class="qrows"><div><b>Northwind</b><span>$1,240</span></div><div><b>Acme Labs</b><span>$860</span></div><div><b>Globex</b><span>$415</span></div></div></div></div>
    <div class="card tilt fade"><span class="kicker">Cloud costs</span><h3>AWS and Azure side by side</h3><p>Month so far, forecast and by service. Loaded only when you ask.</p>
      <div class="viz cost" aria-hidden="true">${cost.map(([m, a, z], i) => `<div style="--i:${i}"><span class="b1" style="--h:${a}%"></span><span class="b2" style="--h:${z}%"></span><em>${m}</em></div>`).join('')}</div></div>
    <div class="card tilt w3 fade"><span class="kicker">Deployments</span><h3>Every host in one list</h3><p>Redeploy, roll back and cancel across Vercel, Netlify, Render, Cloudflare Pages and Fly.io.</p><div class="pic"><div class="shot"><img src="assets/shots/deployments.png" alt="Deployments page" loading="lazy" width="1774" height="1030"></div></div></div>
    <div class="card tilt w3 fade"><span class="kicker">AI</span><h3>Any provider, any coding agent</h3><p>Chat, compare models side by side and run agents inside your project. Several accounts of each.</p>
      <div class="viz provs" aria-hidden="true">${prov.map((p, i) => `<span style="--i:${i}">${p}</span>`).join('')}</div>
      <div class="viz-foot"><b>Compare</b><span>2 to 3 models, one prompt, time and tokens per second</span></div></div>
  </div>`
}
