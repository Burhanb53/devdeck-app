// DevDeck website motion layer: scroll progress, cursor light, live command bar, pinned story, magnetic buttons, tilt, stagger.
;(function () {
  var doc = document
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches
  function $(s, r) { return (r || doc).querySelector(s) }
  function $$(s, r) { return [].slice.call((r || doc).querySelectorAll(s)) }

  // ---------- film grain + scroll progress ----------
  if (!reduce) {
    var g = doc.createElement('div'); g.className = 'grain'; g.setAttribute('aria-hidden', 'true'); doc.body.appendChild(g)
    var bar = doc.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true'); doc.body.appendChild(bar)
    var tick = false
    var upd = function () {
      var h = doc.documentElement.scrollHeight - window.innerHeight
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')'; tick = false
    }
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd) } }, { passive: true }); upd()
  }

  // ---------- cursor light ----------
  if (fine && !reduce) {
    var amb = $('.ambient'), raf = 0, px = 0, py = 0
    window.addEventListener('mousemove', function (e) {
      px = e.clientX; py = e.clientY
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; if (amb) { amb.style.setProperty('--cx', px + 'px'); amb.style.setProperty('--cy', py + 'px') } })
    }, { passive: true })
  }

  // ---------- stagger children of [data-stagger] ----------
  $$('[data-stagger]').forEach(function (p) { [].slice.call(p.children).forEach(function (c, i) { c.style.setProperty('--d', (i * 0.07).toFixed(2) + 's') }) })
  ;['.bento', '.safe-grid', '.integ', '.steps5', '.steps4', '.explorer-grid', '.mgrid'].forEach(function (s) {
    $$(s).forEach(function (p) { [].slice.call(p.children).forEach(function (c, i) { c.style.setProperty('--d', Math.min(i, 8) * 0.06 + 's') }) })
  })

  // ---------- magnetic buttons ----------
  if (fine && !reduce) {
    $$('.btn.lg, .btn.primary').forEach(function (b) {
      b.classList.add('mag')
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect()
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.2).toFixed(1) + 'px)'
      })
      b.addEventListener('mouseleave', function () { b.style.transform = '' })
    })
    // card tilt
    $$('.tilt').forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
        c.style.transform = 'perspective(900px) rotateX(' + (-y * 4).toFixed(2) + 'deg) rotateY(' + (x * 5).toFixed(2) + 'deg) translateY(-2px)'
      })
      c.addEventListener('mouseleave', function () { c.style.transform = '' })
    })
  }

  // ---------- hero deck: tilt, scale on scroll ----------
  var deck = $('.deck-wrap .deck')
  if (deck && !reduce && window.innerWidth > 920) {
    var wrap = deck.parentNode
    var sc = function () {
      var r = wrap.getBoundingClientRect(), p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight * 0.95)))
      deck.style.setProperty('--rx', (7 * (1 - p)).toFixed(2) + 'deg'); deck.style.setProperty('--sc', (0.95 + 0.05 * p).toFixed(3))
    }
    window.addEventListener('scroll', sc, { passive: true }); sc()
    wrap.addEventListener('mousemove', function (e) { var r = wrap.getBoundingClientRect(); deck.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 6).toFixed(2) + 'deg') })
    wrap.addEventListener('mouseleave', function () { deck.style.setProperty('--ry', '0deg') })
  } else if (deck) { deck.style.setProperty('--sc', '1'); deck.style.setProperty('--rx', '0deg') }

  // ---------- live command bar ----------
  var cmdk = $('#cmdk')
  if (cmdk) {
    var DEMOS = [
      { q: 'port 3000', rows: [['PT', 'Stop process on :3000', 'node (my-next-app)'], ['OP', 'Open localhost:3000', 'browser'], ['CK', 'Check port 3000', 'Ports']], done: 'Port 3000 is free' },
      { q: 'runbook deploy', rows: [['RB', 'Run runbook: Deploy to production', '6 steps'], ['RB', 'Run runbook: Rollback', '4 steps'], ['PG', 'Open Runbooks', 'page']], done: 'Runbook started, step 1 of 6' },
      { q: 'vault cpanel', rows: [['VT', 'Copy password: cPanel, northwind.example', 'vault'], ['VT', 'Copy username: cPanel, northwind.example', 'vault'], ['VT', 'Open Vault', 'page']], done: 'Password copied, clears in 30 s' },
      { q: 'restart api', rows: [['DK', 'Restart container api-1', 'Docker'], ['SV', 'Restart service api', 'web-01'], ['PG', 'Open Docker', 'page']], done: 'Container api-1 restarted' }
    ]
    var typed = $('#cmdk-typed'), res = $('#cmdk-res'), done = $('#cmdk-done'), dk = $('.deck'), di = 0, alive = true
    var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms) }) }
    var render = function (d, sel) {
      res.innerHTML = d.rows.map(function (r, i) { return '<li class="' + (sel && i === 0 ? 'sel' : '') + '" style="--k:' + i + '"><span class="ri">' + r[0] + '</span>' + r[1] + '<small>' + r[2] + '</small></li>' }).join('')
    }
    if (reduce) { dk.classList.add('cmd-on'); typed.textContent = DEMOS[0].q; render(DEMOS[0], true); done.textContent = DEMOS[0].done }
    else {
      var visible = true
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting }, { threshold: 0.2 }).observe(dk)
      var run = async function () {
        await sleep(2200)
        while (alive) {
          if (!visible) { await sleep(500); continue }
          var d = DEMOS[di % DEMOS.length]; di++
          typed.textContent = ''; done.textContent = ''; res.innerHTML = ''
          dk.classList.add('cmd-on'); await sleep(500)
          for (var i = 1; i <= d.q.length; i++) { typed.textContent = d.q.slice(0, i); if (i === 2) render(d, false); await sleep(70 + Math.random() * 60) }
          var f = res.querySelector('li'); if (f) f.classList.add('sel'); await sleep(900)
          done.textContent = d.done; await sleep(1800)
          dk.classList.remove('cmd-on'); await sleep(1300)
        }
      }
      run()
    }
  }

  // ---------- pinned story ----------
  var steps = $$('.s-step'), stageVis = $$('.stage-vis'), dots = $$('.stage-dots i'), title = $('#stage-title')
  if (steps.length) {
    var TITLES = steps.map(function (s) { return s.getAttribute('data-title') || '' }), TIMES = steps.map(function (s) { var b = $('.s-num b', s); return b ? b.textContent : '' }), clock = $('#stage-clock')
    var counted = {}
    var countUp = function (root, key) {
      if (counted[key]) return; counted[key] = 1
      $$('[data-to]', root).forEach(function (el) {
        var end = parseFloat(el.getAttribute('data-to')), t0 = null
        if (reduce) { el.textContent = end; return }
        var step = function (t) { if (t0 === null) t0 = t; var p = Math.min(1, (t - t0 - 400) / 1500); if (p < 0) return requestAnimationFrame(step); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step) }
        requestAnimationFrame(step)
      })
    }
    var activate = function (i) {
      steps.forEach(function (s, k) { s.classList.toggle('active', k === i) })
      dots.forEach(function (d, k) { d.classList.toggle('on', k === i) })
      stageVis.forEach(function (v, k) { v.classList.remove('on'); if (k === i) { void v.offsetWidth; v.classList.add('on'); counted['d' + i] = 0; countUp(v, 'd' + i) } })
      if (title) title.textContent = TITLES[i] || ''
      if (clock) clock.textContent = TIMES[i] || ''
    }
    var desktop = function () { return window.innerWidth > 920 }
    if ('IntersectionObserver' in window) {
      var cur = -1
      var so = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return
          var i = +e.target.getAttribute('data-i')
          if (desktop() && i !== cur) { cur = i; activate(i) }
        })
      }, { rootMargin: '-45% 0px -45% 0px' })
      steps.forEach(function (s) { so.observe(s) })
      var mo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && !desktop()) { e.target.classList.add('on'); countUp(e.target, 'm' + $$('.vis-mob').indexOf(e.target)); mo.unobserve(e.target) } })
      }, { threshold: 0.35 })
      $$('.vis-mob').forEach(function (v) { mo.observe(v) })
    } else { stageVis.forEach(function (v) { v.classList.add('on') }); $$('.vis-mob').forEach(function (v) { v.classList.add('on') }) }
    if (desktop()) activate(0)
  }
})()
