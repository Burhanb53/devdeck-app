// DevDeck website effects: animated background, card spotlight, tilt, product tour, counters, marquee.
;(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // background layer
  var bg = document.createElement('div')
  bg.className = 'bg-fx'
  bg.setAttribute('aria-hidden', 'true')
  bg.innerHTML = '<i></i><i></i><i></i>'
  document.body.insertBefore(bg, document.body.firstChild)

  // nav shadow once scrolled
  var nav = document.querySelector('.nav')
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 8) }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  // spotlight follows the mouse on cards
  document.addEventListener('mousemove', function (e) {
    var c = e.target && e.target.closest ? e.target.closest('.card') : null
    if (!c) return
    var r = c.getBoundingClientRect()
    c.style.setProperty('--mx', e.clientX - r.left + 'px')
    c.style.setProperty('--my', e.clientY - r.top + 'px')
  }, { passive: true })

  // marquee: duplicate the items so the loop is seamless
  document.querySelectorAll('.marquee .track').forEach(function (t) { t.innerHTML += t.innerHTML })

  // hero window tilt: follows the mouse, flattens as you scroll
  var stage = document.querySelector('.stage')
  var win = stage && stage.querySelector('.window')
  if (win && !reduce) {
    var mx = 0, base = 6
    stage.addEventListener('mousemove', function (e) {
      var r = stage.getBoundingClientRect()
      mx = ((e.clientX - r.left) / r.width - 0.5) * 8
      win.style.setProperty('--ry', mx.toFixed(2) + 'deg')
    })
    stage.addEventListener('mouseleave', function () { win.style.setProperty('--ry', '0deg') })
    window.addEventListener('scroll', function () {
      var r = stage.getBoundingClientRect()
      var p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight * 1.1)))
      win.style.setProperty('--rx', (base * (1 - p)).toFixed(2) + 'deg')
    }, { passive: true })
  }

  // count-up numbers
  var counters = document.querySelectorAll('[data-count]')
  function count(el) {
    var end = parseFloat(el.getAttribute('data-count')), suf = el.getAttribute('data-suffix') || '', t0 = null
    if (reduce) { el.textContent = end + suf; return }
    function step(t) {
      if (t0 === null) t0 = t
      var p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3)
      el.textContent = Math.round(end * e) + suf
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); io.unobserve(e.target) } }) }, { threshold: 0.6 })
    counters.forEach(function (c) { io.observe(c) })
  } else counters.forEach(count)

  // product tour: tabs that auto-advance
  var tour = document.querySelector('.tour')
  if (tour) {
    var tabs = [].slice.call(tour.querySelectorAll('.tour-tabs button'))
    var slides = [].slice.call(tour.querySelectorAll('.tour-slide'))
    var cap = tour.querySelector('.tour-cap')
    var DUR = 6500, idx = 0, timer = null, paused = false
    tour.style.setProperty('--dur', DUR + 'ms')
    function show(i) {
      idx = (i + tabs.length) % tabs.length
      tabs.forEach(function (b, k) {
        b.classList.remove('on')
        void b.offsetWidth // restart the progress animation
        if (k === idx) b.classList.add('on')
      })
      slides.forEach(function (s, k) { s.classList.toggle('on', k === idx) })
      if (cap) cap.innerHTML = tabs[idx].getAttribute('data-cap') || ''
    }
    function loop() { clearTimeout(timer); if (!reduce && !paused) timer = setTimeout(function () { show(idx + 1); loop() }, DUR) }
    tabs.forEach(function (b, k) { b.addEventListener('click', function () { show(k); loop() }) })
    tour.addEventListener('mouseenter', function () { paused = true; clearTimeout(timer); tabs.forEach(function (b) { b.style.setProperty('animation-play-state', 'paused') }) })
    tour.addEventListener('mouseleave', function () { paused = false; show(idx); loop() })
    show(0)
    loop()
  }
})()
