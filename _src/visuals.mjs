// Animated product visuals for the home page. Pure HTML/CSS/SVG, driven by assets/motion.css and assets/fx.js.
// Everything shown here is illustrative sample data, not real customer data.

const words = (t, start = 0) => t.split(' ').map((w, i) => `<span class="w"><i style="--i:${i + start}">${w}</i></span>`).join(' ')

export function hero({ ic, dlBtn, tick, REPO }) {
  return `<section class="hero"><div class="wrap">
  <a class="pill rise" style="--d:.05s" href="changelog.html"><span class="tag">v<span data-version>1.0.0</span></span><span>126 more services, an agent and deploys to your server</span>${ic('arrow-right')}</a>
  <h1 aria-label="Run your entire dev day from one window.">${words('Run your entire dev day')}<br>${words('from', 5)} <span class="w acc"><i style="--i:6">one</i></span> <span class="w acc"><i style="--i:7">window.</i></span></h1>
  <p class="lead rise" style="--d:.7s">Pull requests, deployments, servers, databases and AI agents in one fast Windows app. Free, and your data never leaves your PC.</p>
  <div class="cta rise" style="--d:.85s">${dlBtn()}<button type="button" class="btn lg" data-film="en">${ic('play')} Watch the film</button></div>
  <div class="meta rise" style="--d:1s"><span>${tick} Free, no account</span><span>${tick} No admin rights</span><span>${tick} Nothing leaves your PC</span></div>
  <div class="deck-wrap rise" style="--d:1.1s">
    <div class="deck beam">
      <div class="bar"><i></i><i></i><i></i><span>DevDeck</span></div>
      <div class="deck-body">
        <img src="assets/screens/home.webp" alt="DevDeck overview dashboard" width="1704" height="989">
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

function vPlan() {
  return `<div class="vis v-plan">
  <div class="v-head"><b>Today</b><span class="v-dim">3 due, 1 overdue</span><span class="tagx ok">32h 26m this week</span></div>
  <div class="tasks">
    <div class="task hot" style="--k:0"><i class="cb"></i><div><b>Fix checkout tax rounding</b><small>Northwind Bakery &middot; due today</small></div><span class="prio">high</span></div>
    <div class="task" style="--k:1"><i class="cb"></i><div><b>Renew SSL on shop.example.com</b><small>Acme Labs &middot; 2 days</small></div><span class="prio mid">med</span></div>
    <div class="task" style="--k:2"><i class="cb"></i><div><b>Backup Postgres to S3</b><small>Globex &middot; Friday</small></div><span class="prio low">low</span></div>
  </div>
  <div class="timer"><span class="rec"></span><div><small>Timer running</small><b>00:12:44</b></div><span class="v-dim">Fix checkout tax rounding</span></div>
</div>`
}
function vRep() {
  const h = [40, 72, 58, 88, 64, 30, 12]
  return `<div class="vis v-rep">
  <div class="v-head"><b>Weekly report</b><span class="tagx ok">drafted from your work</span></div>
  <div class="bars7">${h.map((v, i) => `<div style="--i:${i}"><span style="--h:${v}%"></span><em>${'MTWTFSS'[i]}</em></div>`).join('')}</div>
  <div class="doc">
    <p class="tl" style="--k:0"><span>- Fixed checkout tax rounding (3 commits)</span></p>
    <p class="tl" style="--k:1"><span>- Deployed web-app v183 to production</span></p>
    <p class="tl" style="--k:2"><span>- Resolved disk alert on web-01</span></p>
    <p class="tl tot" style="--k:3"><span>Total 32h 26m &middot; Northwind Bakery</span></p>
  </div>
  <div class="v-actions"><span class="btnx">Copy Markdown</span><span class="btnx merge"><em>Export CSV</em></span></div>
</div>`
}

export function story({ ic }) {
  const steps = [
    { time: '09:00', title: 'Plan', t: 'Start with what needs you', p: 'Open DevDeck and see what is due, what is overdue and what is on fire. Press play on a task and the timer starts for that client.', v: vPlan() },
    { time: '11:00', title: 'AI workspace', t: 'Build with an AI beside you', p: 'Bring your own model or coding agent. One button explains a log, writes the SQL or drafts the commit. Secrets are stripped first, and it only sends when you press it.', v: vAI(ic) },
    { time: '14:00', title: 'GitHub', t: 'Review and merge, right here', p: 'Read the real diff, comment on a line, watch the checks go green and merge. It uses your own gh login, so DevDeck never touches your token.', v: vPR(ic) },
    { time: '15:30', title: 'Deployments', t: 'Ship it. Undo it in one click.', p: 'Vercel, Netlify, Render, Cloudflare, Heroku or your own server. Roll back in a click, but production always asks you to type the project name first.', v: vDep(ic) },
    { time: '16:42', title: 'Servers', t: 'Hear about problems first', p: 'Live CPU, memory and disk for any server over SSH, with alerts in the background. You see it on your desktop before the client sees it on theirs.', v: vSrv() },
    { time: '18:00', title: 'Reports', t: 'Close the day with a report', p: 'Stop the timer. DevDeck writes the stand-up or client report from your commits, tasks and hours. Copy it as Markdown or export the timesheet.', v: vRep() }
  ]
  return `<section id="story" class="story-sec"><div class="wrap">
  <div class="section-head fade"><div class="eyebrow">One day, six moments</div><h2>Follow a day <span class="grad">with DevDeck.</span></h2><p>From the first task to the last report, nothing makes you leave the window.</p></div>
  <div class="story">
    <div class="story-steps">${steps.map((s, i) => `<article class="s-step${i === 0 ? ' active' : ''}" data-i="${i}" data-title="${s.title}">
      <span class="s-num"><b>${s.time}</b></span><h3>${s.t}</h3><p>${s.p}</p>
      <div class="vis-mob"><div class="frame-x">${s.v}</div></div></article>`).join('')}</div>
    <div class="story-stage" aria-hidden="true"><div class="stage-frame beam"><div class="bar"><i></i><i></i><i></i><span id="stage-title">Plan</span></div>
      <div class="stage-body">${steps.map((s, i) => `<div class="stage-vis${i === 0 ? ' on' : ''}" data-i="${i}">${s.v}</div>`).join('')}</div>
      <div class="stage-dots">${steps.map((_, i) => `<i${i === 0 ? ' class="on"' : ''}></i>`).join('')}</div></div>
      <div class="clock" aria-hidden="true"><b id="stage-clock">09:00</b></div></div>
  </div>
</div></section>`
}
