// The film scenes of the home page: the pile of tabs, the big-word screens, the wall, the trust lines, plus the film player.
// Look and timing follow the launch film (../devdeck-launch/src/promo). Styles: assets/cinema.css, behaviour: assets/cinema.js.
import { MODULES } from './data.mjs'

const LOGO = (cls = '') => `<svg class="lock ${cls}" viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" rx="14"/><path d="M15 18l11 10-11 10"/><path class="cur" d="M30 39h11"/></svg>`
const rise = (t) => t.split('|').map((l, i) => `<span class="ln"><i style="--l:${i}">${l}</i></span>`).join('')

// ------------------------------------------------------------ 1. the pile of tabs
const bars = (n, cls = '') => Array.from({ length: n }, (_, i) => `<u class="${cls}" style="width:${[92, 70, 84, 46, 88, 60, 76][i % 7]}%"></u>`).join('')
const KIND = {
  browser: ['Browser', `<div class="k-tabs">${'<s></s>'.repeat(8)}</div><div class="k-pad">${bars(6)}</div>`, 'light'],
  term: ['Terminal', '<pre>$ ssh deploy@web-01\nLast login: Tue 08:12\n$ tail -f app.log\nGET /invoices 200 38ms\n<em>POST /checkout 500 1204ms</em>\nretrying in 5s...\n$ docker ps\npostgres   Up 2 hours</pre>', 'dark'],
  sheet: ['passwords.xlsx', `<div class="k-grid">${'<s></s>'.repeat(40)}</div>`, 'light'],
  chat: ['Chat', `<div class="k-chat"><div>${bars(6)}</div><div>${bars(7)}</div></div>`, 'dark'],
  cloud: ['Cloud console', `<div class="k-pad"><div class="k-bars">${[38, 62, 45, 80, 58, 92, 70, 40, 66, 85].map((h) => `<s style="height:${h}%"></s>`).join('')}</div>${bars(3)}</div>`, 'dark'],
  docs: ['Docs', `<div class="k-pad">${bars(8)}</div>`, 'light'],
  panel: ['Hosting panel', `<div class="k-icons">${'<s></s>'.repeat(12)}</div>`, 'light'],
  code: ['Code editor', `<div class="k-pad k-code">${bars(8)}</div>`, 'dark']
}
// kind, centre x %, centre y %, width (of 100), turn, when it opens (0..1 of the scene)
const WINS = [['browser', 24, 30, 30, -2, 0], ['term', 74, 34, 28, 2, .03], ['chat', 48, 74, 28, -1, .07], ['sheet', 12, 72, 27, 2, .1], ['cloud', 84, 76, 29, -2, .13], ['docs', 50, 20, 25, 1, .16], ['panel', 90, 16, 24, 3, .19], ['code', 30, 56, 29, -3, .22], ['term', 66, 60, 26, 2, .25], ['browser', 8, 20, 26, -3, .27], ['sheet', 70, 88, 27, 1, .29], ['term', 36, 90, 26, -2, .31], ['chat', 94, 48, 24, 2, .33], ['cloud', 56, 44, 25, -1, .35]]

export const chaos = () => `<section class="cx" id="problem" aria-label="The problem: too many tabs">
  <p class="sr">How many tabs do you have open? 47 tabs, 9 terminals and one dead website. Close everything. DevDeck puts it in one window.</p>
  <div class="cx-pin" aria-hidden="true">
    <div class="cx-desk">${WINS.map(([k, x, y, w, r, at]) => `<div class="cx-w ${KIND[k][2]}" data-at="${at}" data-x="${x}" data-y="${y}" style="left:${x}%;top:${y}%;--w:${w};--r:${r}deg"><div class="cx-in"><b>${KIND[k][0]}<span></span></b>${KIND[k][1]}</div></div>`).join('')}</div>
    <div class="cx-shade"></div><div class="cx-red"></div>
    <div class="cx-words">${['How many|tabs?', '47|tabs.', '9|terminals.', '1 dead|website.', 'Close|everything.'].map((t, i) => `<p class="cx-word${i === 0 ? ' on' : ''}${i === 3 ? ' bad' : ''}">${t.replace('|', '<br>')}</p>`).join('')}</div>
    <div class="cx-core"></div>
    <div class="cx-brand"><div class="cx-lock">${LOGO()}<span>DevDeck</span></div></div>
  </div>
</section>`

// ------------------------------------------------------------ 2. the film
export const film = ({ ic }) => `<section class="film" id="film"><div class="wrap">
  <div class="film-head"><h2>Your whole day.<br>One window.</h2><p>See DevDeck at work in two minutes. The same voice tells it in English and in Hindi.</p></div>
  <div class="film-card"><video class="film-loop" muted loop playsinline preload="none" poster="assets/film/poster.webp" data-src="assets/film/preview.mp4" aria-hidden="true" tabindex="-1"></video>
    <div class="film-go"><button type="button" class="film-play" data-film="en" aria-label="Play the film in English">${ic('play')}</button>
      <div class="film-lang"><button type="button" data-film="en">English <small>2:11</small></button><button type="button" data-film="hi" lang="hi">&#2361;&#2367;&#2344;&#2381;&#2342;&#2368; <small>2:08</small></button></div></div></div>
</div></section>`

/** On every page: opened by any [data-film] button. */
export const filmDialog = ({ ic }) => `<dialog class="fd" id="film-dialog" aria-label="DevDeck film"><div class="fd-bar"><div class="fd-seg"><button type="button" data-lang="en">English</button><button type="button" data-lang="hi" lang="hi">&#2361;&#2367;&#2344;&#2381;&#2342;&#2368;</button></div><button type="button" class="icon-btn fd-x" aria-label="Close the film">${ic('x')}</button></div><video controls playsinline preload="none"></video></dialog>`

// ------------------------------------------------------------ 3. one big word, one real screen
const SCN = [
  { pal: 'd', t: 'Find|anything.', p: 'Press <kbd>Ctrl</kbd> <kbd>K</kbd> and type a name. A project, a server, a client login: it is right there.', img: ['search-0', 'search-1', 'search-2', 'search-3', 'search-4'], step: 420, crop: [50, 24, 1.5], to: 'palette', more: 'The command bar' },
  { pal: 'r', t: 'Site down?|Know first.', p: 'DevDeck watches your sites from the tray and shows a Windows alert the moment one stops answering.', img: ['uptime-down'], crop: [96, 62, 1.55], to: 'uptime', more: 'Uptime and SSL' },
  { pal: 'w', t: 'Databases.', p: 'MySQL, PostgreSQL, SQL Server, Oracle, MongoDB, Redis and SQLite. Imported connections start read-only, so nothing breaks by accident.', img: ['databases'], crop: [36, 18, 1.5], to: 'databases', more: 'What it can do' },
  { pal: 'a', t: 'Docker.|Kubernetes.', p: 'Start and stop containers, then check your pods, nodes and deployments in the same window.', img: ['docker', 'k8s'], step: 2400, crop: [40, 14, 1.35], to: 'k8s', more: 'Kubernetes in DevDeck' },
  { pal: 'd', t: 'Every|cloud.', p: 'AWS, Azure, Google Cloud and Oracle Cloud through their own command line tools. No new logins, no console maze.', img: ['aws', 'azure', 'gcp'], step: 2200, crop: [50, 12, 1.3], to: 'fleet', more: 'Cloud health' },
  { pal: 'w', t: 'Bring your|own AI.', p: 'Claude Code, Codex, Gemini or your own key. Ask it to find bugs in your changes before you ship them.', img: ['ai-typed', 'ai-answer'], step: 2400, crop: [46, 40, 1.5], to: 'ai', more: 'The AI workspace' }
]
export const scenes = ({ ic }) => `<section class="scns" id="tour" aria-label="The real screens">${SCN.map((s, i) => `<article class="scn pal-${s.pal}${i % 2 ? ' flip' : ''}" style="--n:${Math.max(...s.t.split('|').map((l) => l.length))}"><div class="scn-in">
    <div class="scn-win" data-step="${s.step || 0}" style="--cx:${s.crop[0]}%;--cy:${s.crop[1]}%;--cz:${s.crop[2]}">${s.img.map((id, k) => `<img src="assets/screens/${id}.webp" alt="${k ? '' : `DevDeck screen: ${s.t.replace('|', ' ')}`}" width="1704" height="989" loading="lazy"${k ? '' : ' class="on"'}>`).join('')}</div>
    <div class="scn-txt"><h3>${rise(s.t)}</h3><p>${s.p}</p><a href="features.html#m-${s.to}">${s.more} ${ic('arrow-right')}</a></div>
  </div></article>`).join('')}</section>`

// ------------------------------------------------------------ 4. the wall
const WALL = ['integrations', 'ship', 'agent', 'doctor', 'invoices', 'readiness', 'integrations-board', 'deployments', 'github', 'databases', 'docker', 'k8s', 'time', 'uptime', 'projects', 'envs', 'aihub-keys', 'domains', 'monitoring', 'vault', 'release', 'myday', 'aws', 'costs', 'home', 'logs', 'accounts', 'inbox', 'calendar', 'cicd', 'api', 'ports', 'terminal', 'dns', 'incidents', 'reports', 'clients', 'azure', 'gcp', 'runbooks', 'toolbox', 'network']
export const wall = () => `<section class="wl" aria-label="${MODULES.length} tools in one app"><p class="sr">${MODULES.length} tools. One app.</p><div class="wl-pin" aria-hidden="true">
  <div class="wl-grid">${WALL.map((id) => `<img src="assets/wall/${id}.webp" alt="" width="520" height="302" loading="lazy">`).join('')}</div><div class="wl-shade"></div>
  <div class="wl-a"><b data-n="${MODULES.length}">${MODULES.length}</b><span>tools.</span></div><div class="wl-b">One app.</div></div></section>`

// ------------------------------------------------------------ 5. three lines that matter
export const vows = () => `<section class="vow" aria-label="Privacy"><div class="wrap">${['No account.', 'No tracking.', 'Your data stays on your PC.'].map((t) => `<p>${rise(t)}</p>`).join('')}</div></section>`

export const finale = ({ ic, dlBtn }) => `<section class="fin"><div class="wrap"><div class="fin-card">${LOGO('big')}<h2>${rise('Close the tabs.|Open DevDeck.')}</h2>
  <div class="cta">${dlBtn('ink lg')}<button type="button" class="btn lg glass" data-film="en">${ic('play')} Watch the film</button></div>
  <p>Free for Windows 10 and 11. No account, no admin rights.</p></div></div></section>`
