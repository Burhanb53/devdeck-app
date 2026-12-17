// DevDeck website: reads the releases of this repo from the GitHub API, so a new release shows up
// on every page (version, download links, sizes, changelog) without editing the site.
;(function () {
  var REPO = 'Burhanb53/devdeck-app'
  var RELEASES = 'https://github.com/' + REPO + '/releases'
  var API = 'https://api.github.com/repos/' + REPO + '/releases?per_page=50'
  var CACHE = 'devdeck-releases-v1'

  // nav: mobile menu + current page
  var btn = document.querySelector('.menu-btn')
  var links = document.querySelector('.nav-links')
  if (btn && links) btn.addEventListener('click', function () { links.classList.toggle('open') })
  var here = location.pathname.split('/').pop() || 'index.html'
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    if (a.getAttribute('href') === here) a.classList.add('on')
  })
  var y = document.querySelector('[data-year]')
  if (y) y.textContent = String(new Date().getFullYear())

  // reveal on scroll
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } })
    }, { rootMargin: '0px 0px -8% 0px' })
    document.querySelectorAll('.fade').forEach(function (el) { io.observe(el) })
  } else document.querySelectorAll('.fade').forEach(function (el) { el.classList.add('in') })

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] })
  }
  function mb(n) { return n ? (n / 1048576).toFixed(0) + ' MB' : '' }
  function date(s) { return new Date(s).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) }

  // small, safe markdown: everything is escaped first, then a few patterns are turned back into tags
  function inline(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>')
  }
  function md(src) {
    var out = [], list = null, table = null
    function flush() {
      if (list) { out.push('<ul>' + list.join('') + '</ul>'); list = null }
      if (table) { out.push('<table>' + table.join('') + '</table>'); table = null }
    }
    String(src || '').replace(/\r/g, '').split('\n').forEach(function (line) {
      var t = line.trim(), m
      if (!t) return flush()
      if ((m = /^#{1,6}\s+(.*)$/.exec(t))) { flush(); out.push('<h3>' + inline(m[1]) + '</h3>'); return }
      if ((m = /^[-*]\s+(.*)$/.exec(t))) { if (table) flush(); (list = list || []).push('<li>' + inline(m[1]) + '</li>'); return }
      if (/^\|.*\|$/.test(t)) {
        if (/^\|[\s:|-]+\|$/.test(t)) return
        if (list) flush()
        var cells = t.slice(1, -1).split('|').map(function (c) { return '<td>' + inline(c.trim()) + '</td>' })
        ;(table = table || []).push('<tr>' + cells.join('') + '</tr>')
        return
      }
      flush()
      out.push('<p>' + inline(t) + '</p>')
    })
    flush()
    return out.join('')
  }

  function load() {
    try {
      var c = JSON.parse(sessionStorage.getItem(CACHE) || 'null')
      if (c && Date.now() - c.at < 10 * 60 * 1000) return Promise.resolve(c.list)
    } catch (e) {}
    return fetch(API, { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { if (!r.ok) throw new Error('GitHub ' + r.status); return r.json() })
      .then(function (list) {
        list = list.filter(function (r) { return !r.draft })
        try { sessionStorage.setItem(CACHE, JSON.stringify({ at: Date.now(), list: list })) } catch (e) {}
        return list
      })
  }

  function asset(rel, re) {
    return (rel.assets || []).filter(function (a) { return re.test(a.name) })[0]
  }
  function set(sel, fn) { document.querySelectorAll(sel).forEach(fn) }

  load().then(function (list) {
    var stable = list.filter(function (r) { return !r.prerelease })
    var latest = stable[0] || list[0]
    if (!latest) return
    var v = latest.tag_name.replace(/^v/, '')
    var exe = asset(latest, /\.exe$/i), msi = asset(latest, /\.msi$/i)
    set('[data-version]', function (el) { el.textContent = v })
    set('[data-date]', function (el) { el.textContent = date(latest.published_at) })
    set('[data-exe]', function (el) { if (exe) el.href = exe.browser_download_url })
    set('[data-msi]', function (el) { if (msi) el.href = msi.browser_download_url })
    set('[data-exe-size]', function (el) { if (exe) el.textContent = mb(exe.size) })
    set('[data-msi-size]', function (el) { if (msi) el.textContent = mb(msi.size) })
    set('[data-exe-name]', function (el) { if (exe) el.textContent = exe.name })
    set('[data-msi-name]', function (el) { if (msi) el.textContent = msi.name })
    set('[data-latest-notes]', function (el) { el.innerHTML = md(latest.body) })
    set('[data-sk]', function (el) { el.classList.remove('sk') })

    var log = document.querySelector('[data-changelog]')
    if (log) {
      log.innerHTML = list.map(function (r, i) {
        var e = asset(r, /\.exe$/i), m = asset(r, /\.msi$/i)
        var tags = (i === 0 ? '<span class="badge green">Latest</span> ' : '') + (r.prerelease ? '<span class="badge yellow">Preview</span>' : '')
        return '<article class="rel" id="' + esc(r.tag_name) + '"><div class="side"><div class="v">' + esc(r.tag_name) + '</div><div class="d">' + esc(date(r.published_at)) + '</div>' + tags + '</div>' +
          '<div class="body">' + md(r.body) + '<div class="assets">' +
          (e ? '<a class="btn sm" href="' + esc(e.browser_download_url) + '">Download .exe · ' + mb(e.size) + '</a>' : '') +
          (m ? '<a class="btn sm" href="' + esc(m.browser_download_url) + '">.msi</a>' : '') +
          '</div></div></article>'
      }).join('')
    }
    var older = document.querySelector('[data-older]')
    if (older) {
      var rows = list.slice(1)
      older.innerHTML = rows.length
        ? rows.map(function (r) {
            var e = asset(r, /\.exe$/i), m = asset(r, /\.msi$/i)
            return '<tr><td><b>' + esc(r.tag_name) + '</b></td><td>' + esc(date(r.published_at)) + '</td><td>' +
              (e ? '<a class="link" href="' + esc(e.browser_download_url) + '">.exe</a>' : '') + (m ? ' &nbsp; <a class="link" href="' + esc(m.browser_download_url) + '">.msi</a>' : '') +
              '</td><td><a class="link" href="changelog.html#' + esc(r.tag_name) + '">What changed</a></td></tr>'
          }).join('')
        : '<tr><td colspan="4">This is the first release. Older versions will be listed here.</td></tr>'
    }
  }).catch(function () {
    // API unreachable or rate-limited: every download button already points at the GitHub releases page
    set('[data-sk]', function (el) { el.classList.remove('sk') })
    var log = document.querySelector('[data-changelog]')
    if (log) log.innerHTML = '<p class="note">Could not load the release list right now. See every version on <a class="link" href="' + RELEASES + '">GitHub Releases</a>.</p>'
    var older = document.querySelector('[data-older]')
    if (older) older.innerHTML = '<tr><td colspan="4">See all versions on <a class="link" href="' + RELEASES + '">GitHub Releases</a>.</td></tr>'
  })
})()
