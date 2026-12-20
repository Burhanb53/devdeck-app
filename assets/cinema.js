// DevDeck website: scroll-driven film scenes (assets/cinema.css) and the film player. Reads scroll once per frame, writes only transforms and opacity.
;(function () {
  var doc = document, reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  function $(s, r) { return (r || doc).querySelector(s) }
  function $$(s, r) { return [].slice.call((r || doc).querySelectorAll(s)) }
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x }
  function seg(p, a, b) { return cl((p - a) / (b - a)) }

  // ---------- the film player ----------
  var dlg = $('#film-dialog')
  if (dlg) {
    var v = $('video', dlg), segs = $$('[data-lang]', dlg)
    var load = function (lang) {
      var tall = window.innerWidth < 700 && window.innerHeight > window.innerWidth
      dlg.classList.toggle('tall', tall); segs.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-lang') === lang); b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)) })
      v.poster = 'assets/film/poster' + (tall ? '-tall' : '') + '.webp'; v.innerHTML = '<track kind="captions" srclang="' + lang + '" label="' + (lang === 'hi' ? 'Hindi' : 'English') + '" src="assets/film/devdeck-' + lang + '.vtt">'
      v.src = 'assets/film/devdeck-' + lang + (tall ? '-tall' : '') + '.mp4'
      var pr = v.play(); if (pr) pr.catch(function () {})
    }
    var shut = function () { v.pause(); doc.body.style.overflow = '' }
    doc.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-film]'); if (!b) return; e.preventDefault(); dlg.showModal(); doc.body.style.overflow = 'hidden'; load(b.getAttribute('data-film')) })
    segs.forEach(function (b) { b.addEventListener('click', function () { load(b.getAttribute('data-lang')) }) })
    $('.fd-x', dlg).addEventListener('click', function () { dlg.close() })
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close() }); dlg.addEventListener('close', shut)
  }
  var loop = $('.film-loop')
  if (loop && !reduce && 'IntersectionObserver' in window) new IntersectionObserver(function (es) {
    if (es[0].isIntersecting) { if (!loop.src) loop.src = loop.getAttribute('data-src'); var p = loop.play(); if (p) p.catch(function () {}) } else loop.pause()
  }, { rootMargin: '200px' }).observe(loop)

  // ---------- lines that rise when seen ----------
  var up = $$('.fin-card, .vow p')
  if (reduce || !('IntersectionObserver' in window)) $$('.fin-card, .vow p, .scn').forEach(function (e) { e.classList.add('on') })
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target) } }) }, { rootMargin: '0px 0px -18% 0px' })
    up.forEach(function (e) { io.observe(e) })
  }

  // ---------- screens that change by themselves (typing, next cloud) ----------
  $$('.scn-win').forEach(function (w) {
    var im = $$('img', w), step = +w.getAttribute('data-step'), i = 0; if (im.length < 2 || reduce) return
    var go = function () { if (w.closest('.scn').classList.contains('on')) { i = (i + 1) % im.length; im.forEach(function (m, k) { m.classList.toggle('on', k === i) }) } setTimeout(go, i === im.length - 1 ? Math.max(step, 2600) : step) }
    setTimeout(go, step)
  })

  // ---------- scroll ----------
  var cx = $('.cx'), pin = $('.cx-pin'), wins = $$('.cx-w'), words = $$('.cx-word'), red = -1, scn = $$('.scn'), wl = $('.wl'), wp = $('.wl-pin'), num = $('.wl-a b'), vow = $$('.vow p')
  var AT = [0, .17, .29, .4, .53], N = num ? +num.getAttribute('data-n') : 0
  if (reduce) { wins.forEach(function (w) { w.classList.add('up') }); return }

  // ---------- gliding mouse wheel: a wheel click moves 100 px at once, this spreads it over a few frames ----------
  // Touch, keyboard, scrollbar and slow touchpad moves stay native. Zoom (Ctrl) and inner scroll areas are left alone.
  var root = doc.documentElement, goal = 0, pos = 0, last = 0, gliding = false
  var stop = function () { gliding = false }
  var inner = function (e, dy) {
    for (; e && e !== doc.body && e !== root; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY) && (dy > 0 ? e.scrollTop + e.clientHeight < e.scrollHeight - 1 : e.scrollTop > 0)) return true
    return false
  }
  var glide = function (now) {
    if (!gliding) return
    if (Math.abs(window.scrollY - pos) > 3) return stop() // something else moved the page
    var dt = Math.min(.05, (now - last) / 1000); last = now; pos += (goal - pos) * (1 - Math.exp(-dt * 8.5))
    if (Math.abs(goal - pos) < .6) { pos = goal; gliding = false }
    window.scrollTo({ top: pos, behavior: 'instant' }); if (gliding) requestAnimationFrame(glide)
  }
  if (window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('wheel', function (e) {
      var dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1)
      if (e.defaultPrevented || e.ctrlKey || e.shiftKey || !dy || Math.abs(e.deltaX) > Math.abs(dy) || (dlg && dlg.open) || doc.body.style.overflow === 'hidden') return
      if (!gliding && Math.abs(dy) < 40) return
      if (inner(e.target, dy)) return
      e.preventDefault()
      if (!gliding) { goal = pos = window.scrollY; last = performance.now(); gliding = true; requestAnimationFrame(glide) }
      goal = Math.max(0, Math.min(root.scrollHeight - window.innerHeight, goal + dy))
    }, { passive: false })
    window.addEventListener('pointerdown', stop, { passive: true }); window.addEventListener('keydown', stop)
  }

  if (!cx && !scn.length) return
  var memo = new Map() // skip writes that change nothing
  var set = function (el, k, x) { var m = memo.get(el); if (!m) memo.set(el, m = {}); if (m[k] !== x) { m[k] = x; el.style.setProperty(k, x) } }
  var scnWin = scn.map(function (a) { return a.querySelector('.scn-win') })
  var smooth = function (x) { return x * x * (3 - 2 * x) }
  function frame() {
    tick = false
    // read everything first, then write: one layout per frame
    var H = window.innerHeight, r = cx && cx.getBoundingClientRect(), W = pin ? pin.offsetWidth : 0, b = wl && wl.getBoundingClientRect()
    var tops = scn.map(function (a) { return a.getBoundingClientRect().top }), vt = vow.map(function (e) { return e.getBoundingClientRect().top })
    if (r && r.bottom > 0 && r.top < H) {
      var p = cl(-r.top / (r.height - H)), early = cl((H - r.top) / H) * .1 // a few windows are open before the scene pins
      var i = 0; AT.forEach(function (a, k) { if (p >= a) i = k })
      if (i !== red) { red = i; words.forEach(function (w, k) { w.classList.toggle('on', k === i) }); pin.classList.toggle('bad', i === 3) }
      var s = seg(p, .62, .8)
      wins.forEach(function (w, k) {
        w.classList.toggle('up', WX[k][2] * 1.25 < p + early)
        var t = cl((s - (wins.length - 1 - k) * .03) / .6), e = t * t * t
        set(w, '--e', e.toFixed(4)); set(w, '--tx', ((50 - WX[k][0]) / 100 * W * e).toFixed(1) + 'px'); set(w, '--ty', ((50 - WX[k][1]) / 100 * H * e).toFixed(1) + 'px')
      })
      set(pin, '--zoom', (1 + p * .08).toFixed(4)); var g = seg(s, .45, .9); set(pin, '--ws', (1 - g * g * g).toFixed(4)); set(pin, '--wr', (-8 * g * g * g).toFixed(2) + 'deg'); set(pin, '--core', seg(s, .5, 1).toFixed(3))
      var o = smooth(seg(p, .76, .9)); set(pin, '--open', (o * 80).toFixed(2) + '%'); set(pin, '--ls', (1.35 - .35 * (1 - Math.pow(1 - seg(p, .76, .94), 3))).toFixed(4))
    }
    scn.forEach(function (a, k) {
      var t = tops[k], nx = k + 1 < scn.length ? tops[k + 1] : H
      if (t > H || nx < -H) { if (t > H) a.classList.remove('on'); return }
      set(scnWin[k], '--away', smooth(cl(t / H)).toFixed(4)); a.classList.toggle('on', t < H * .5); set(a, '--gone', smooth(cl(1 - nx / H)).toFixed(4))
    })
    if (b && b.bottom > 0 && b.top < H) {
      var m = cl(-b.top / (b.height - H)), z = smooth(seg(m, 0, .66)); set(wp, '--zs', Math.pow(3.6, 1 - z).toFixed(4)); set(wp, '--zr', (-7 * z).toFixed(3) + 'deg')
      var n = String(Math.max(1, Math.round(N * seg(m, .02, .56)))); if (num.textContent !== n) num.textContent = n; wp.classList.toggle('two', m > .7)
    }
    var seen = -1; vt.forEach(function (t, k) { if (t < H * .62) seen = k }); vow.forEach(function (e, k) { e.classList.toggle('dim', k < seen) })
  }
  var WX = wins.map(function (w) { return [+w.getAttribute('data-x'), +w.getAttribute('data-y'), +w.getAttribute('data-at')] })
  var tick = false, ask = function () { if (!tick) { tick = true; requestAnimationFrame(frame) } }
  window.addEventListener('scroll', ask, { passive: true }); window.addEventListener('resize', ask); frame()
})()
