// DevDeck website behaviour: theme, mobile menu, mega menu, reveal, counters, tabs, product tour, feature search, scroll-spy.
;(function () {
  var doc = document
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  function $(s, r) { return (r || doc).querySelector(s) }
  function $$(s, r) { return [].slice.call((r || doc).querySelectorAll(s)) }

  // ---------- theme ----------
  var themeBtn = $('.theme-btn')
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = doc.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light'
    doc.documentElement.setAttribute('data-theme', next)
    try { localStorage.setItem('dd-theme', next) } catch (e) {}
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', next === 'light' ? '#fbfbfd' : '#07080c')
  })

  // ---------- nav ----------
  var nav = $('#nav')
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 8) }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll()
  var menuBtn = $('.menu-btn')
  function setMenu(open) {
    if (!nav || !menuBtn) return
    var panel = $('#nav-links'); if (panel) panel.style.top = open ? Math.max(0, nav.getBoundingClientRect().bottom) + 'px' : ''
    nav.classList.toggle('open', open)
    menuBtn.setAttribute('aria-expanded', String(open))
    doc.body.style.overflow = open ? 'hidden' : ''
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')) })
  $$('.nav-links a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false) }) })
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); $$('.dd.show').forEach(function (d) { d.classList.remove('show') }) } })
  window.addEventListener('resize', function () { if (window.innerWidth > 920) setMenu(false) })
  $$('.dd > button').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation()
      var dd = b.parentNode, open = !dd.classList.contains('show')
      $$('.dd.show').forEach(function (d) { d.classList.remove('show') })
      dd.classList.toggle('show', open)
      b.setAttribute('aria-expanded', String(open))
    })
  })
  doc.addEventListener('click', function (e) { if (!e.target.closest('.dd')) $$('.dd.show').forEach(function (d) { d.classList.remove('show') }) })

  // ---------- reveal on scroll ----------
  var fades = $$('.fade')
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } })
    }, { rootMargin: '0px 0px -6% 0px' })
    fades.forEach(function (el) { io.observe(el) })
  } else fades.forEach(function (el) { el.classList.add('in') })

  // ---------- card spotlight ----------
  doc.addEventListener('mousemove', function (e) {
    var c = e.target && e.target.closest ? e.target.closest('.card') : null
    if (!c) return
    var r = c.getBoundingClientRect()
    c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px')
  }, { passive: true })

  // ---------- marquee ----------
  $$('.marquee .track').forEach(function (t) { t.innerHTML += t.innerHTML })

  // ---------- hero window tilt ----------
  var stage = $('.stage'), win = stage && $('.window', stage)
  if (win && !reduce && window.innerWidth > 920) {
    stage.addEventListener('mousemove', function (e) {
      var r = stage.getBoundingClientRect()
      win.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 7).toFixed(2) + 'deg')
    })
    stage.addEventListener('mouseleave', function () { win.style.setProperty('--ry', '0deg') })
    window.addEventListener('scroll', function () {
      var r = stage.getBoundingClientRect()
      var p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight * 1.1)))
      win.style.setProperty('--rx', (6 * (1 - p)).toFixed(2) + 'deg')
    }, { passive: true })
  } else if (win) win.style.setProperty('--rx', '0deg')

  // ---------- counters ----------
  function count(el) {
    var end = parseFloat(el.getAttribute('data-count')), suf = el.getAttribute('data-suffix') || '', t0 = null
    if (reduce) { el.textContent = end + suf; return }
    function step(t) {
      if (t0 === null) t0 = t
      var p = Math.min(1, (t - t0) / 1300), e = 1 - Math.pow(1 - p, 3)
      el.textContent = Math.round(end * e) + suf
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  var counters = $$('[data-count]')
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); cio.unobserve(e.target) } }) }, { threshold: 0.6 })
    counters.forEach(function (c) { cio.observe(c) })
  }

  // ---------- generic tabs: [data-tabs=name] buttons control [data-panels=name] panels ----------
  $$('[data-tabs]').forEach(function (bar) {
    var name = bar.getAttribute('data-tabs'), box = $('[data-panels="' + name + '"]')
    if (!box) return
    var btns = $$('button', bar)
    btns.forEach(function (b) {
      b.setAttribute('role', 'tab')
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', String(x === b)) })
        $$('[data-panel]', box).forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-panel') === b.getAttribute('data-tab')) })
      })
    })
  })

  // ---------- product tour ----------
  var tour = $('.tour')
  if (tour) {
    var tabs = $$('.tour-tabs button', tour), slides = $$('.tour-slide', tour), cap = $('.tour-cap', tour)
    var DUR = 6500, idx = 0, timer = null, paused = false
    tour.style.setProperty('--dur', DUR + 'ms')
    var show = function (i) {
      idx = (i + tabs.length) % tabs.length
      tabs.forEach(function (b, k) { b.classList.remove('on'); void b.offsetWidth; if (k === idx) b.classList.add('on') })
      slides.forEach(function (s, k) { s.classList.toggle('on', k === idx) })
      if (cap) cap.innerHTML = tabs[idx].getAttribute('data-cap') || ''
      var on = tabs[idx]; if (on && on.scrollIntoView && tour.querySelector('.tour-tabs').scrollWidth > tour.clientWidth) { var bar = on.parentNode; bar.scrollTo({ left: on.offsetLeft - bar.clientWidth / 2 + on.clientWidth / 2, behavior: 'smooth' }) }
    }
    var loop = function () { clearTimeout(timer); if (!reduce && !paused) timer = setTimeout(function () { show(idx + 1); loop() }, DUR) }
    tabs.forEach(function (b, k) { b.addEventListener('click', function () { show(k); loop() }) })
    tour.addEventListener('mouseenter', function () { paused = true; clearTimeout(timer); tabs.forEach(function (b) { b.style.animationPlayState = 'paused' }) })
    tour.addEventListener('mouseleave', function () { paused = false; show(idx); loop() })
    show(0); loop()
  }

  // ---------- feature catalog: search, filter, scroll-spy ----------
  var list = $('#f-list')
  if (list) {
    var input = $('#f-search'), chips = $$('#f-chips button'), cards = $$('.fm', list), cats = $$('.f-cat', list), none = $('#f-none')
    var tocLinks = $$('#f-toc a'), tocHeads = $$('#f-toc .h')
    var cat = 'all'
    var apply = function () {
      var q = input.value.trim().toLowerCase(), terms = q.split(/\s+/).filter(Boolean), total = 0
      cards.forEach(function (c) {
        var hay = c.getAttribute('data-search')
        var ok = (cat === 'all' || c.getAttribute('data-cat') === cat) && terms.every(function (t) { return hay.indexOf(t) !== -1 })
        c.classList.toggle('hide', !ok)
        if (ok) total++
      })
      cats.forEach(function (s, i) {
        var n = $$('.fm:not(.hide)', s).length
        s.classList.toggle('hide', n === 0)
        var cnt = $('[data-n]', s); if (cnt) { cnt.textContent = n; var u = $('[data-u]', s); if (u) u.textContent = n === 1 ? u.getAttribute('data-one') || 'page' : u.getAttribute('data-many') || 'pages' }
        if (tocHeads[i]) tocHeads[i].style.display = n ? '' : 'none'
      })
      tocLinks.forEach(function (a) { var c = $('#' + a.getAttribute('data-for')); a.style.display = c && c.classList.contains('hide') ? 'none' : '' })
      none.classList.toggle('show', total === 0)
    }
    input.addEventListener('input', apply)
    chips.forEach(function (b) {
      b.addEventListener('click', function () {
        cat = b.getAttribute('data-filter')
        chips.forEach(function (x) { x.classList.toggle('on', x === b) })
        apply()
        if (cat !== 'all') { var s = $('#cat-' + cat); if (s) s.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }) }
      })
    })
    // opening a card by hash while a filter hides it: clear the filter
    var reveal = function () {
      var h = location.hash.slice(1); if (!h) return
      var t = doc.getElementById(h)
      if (t && (t.classList.contains('hide'))) { input.value = ''; cat = 'all'; chips.forEach(function (x, i) { x.classList.toggle('on', i === 0) }); apply() }
      if (t) { t.scrollIntoView(); if (t.classList.contains('fm')) { t.style.borderColor = 'var(--brand)'; setTimeout(function () { t.style.borderColor = '' }, 1800) } }
    }
    window.addEventListener('hashchange', reveal); if (location.hash) setTimeout(reveal, 60)
    // scroll-spy
    if ('IntersectionObserver' in window) {
      var spy = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return
          tocLinks.forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-for') === e.target.id) })
          var on = $('#f-toc a.on'); if (on && window.innerWidth <= 920) on.parentNode.scrollTo({ left: on.offsetLeft - 40, behavior: 'smooth' })
        })
      }, { rootMargin: '-25% 0px -65% 0px' })
      cards.forEach(function (c) { spy.observe(c) })
    }
  }

  // ---------- docs scroll-spy ----------
  var dtoc = $('#d-toc')
  if (dtoc && 'IntersectionObserver' in window) {
    var links = $$('a', dtoc)
    var heads = $$('.prose h2[id]')
    var dspy = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id) }) })
    }, { rootMargin: '-15% 0px -75% 0px' })
    heads.forEach(function (h) { dspy.observe(h) })
  }

  // ---------- copy buttons on code blocks ----------
  $$('.prose pre').forEach(function (pre) {
    var b = doc.createElement('button')
    b.type = 'button'; b.textContent = 'Copy'; b.setAttribute('aria-label', 'Copy code')
    b.style.cssText = 'position:absolute;top:8px;right:8px;padding:3px 9px;font-size:12px;border-radius:6px;border:1px solid var(--line-2);background:var(--surface-2);color:var(--muted)'
    b.addEventListener('click', function () {
      var c = pre.querySelector('code'), t = (c || pre).textContent
      if (navigator.clipboard) navigator.clipboard.writeText(t.trim()).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy' }, 1500) })
    })
    pre.appendChild(b)
  })
})()
