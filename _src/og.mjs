// Renders assets/og/*.png (1200x630) from _src/og.html with headless Chrome.  Usage: node _src/og.mjs
// Set CHROME to the browser path if it is not the default Windows install.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const pages = [
  ['og-home', { k: 'Desktop command center', t: 'Your whole dev day, in *one window.*', d: 'Pull requests, deployments, servers, databases, clusters and AI agents in one fast Windows app.' }],
  ['og-features', { k: '72 tools, 7 areas', t: 'Everything DevDeck *can do.*', d: 'GitHub, Kubernetes, AWS, Azure, servers, databases, monitoring, incidents, AI and client work.', s: 'github-pr.png' }],
  ['og-integrations', { k: 'Integrations', t: '200+ services, *one window.*', d: 'Bitbucket, Jenkins, Portainer, Stripe, Google Drive, WordPress and many more, with your own keys.', s: 'integrations.png' }],
  ['og-download', { k: 'Free for Windows', t: 'Download *DevDeck.*', d: 'EXE installer and MSI package. No account, no admin rights, installs in two minutes.' }],
  ['og-docs', { k: 'Documentation', t: 'Install, set up and *master it.*', d: 'Guides for every feature: GitHub, deployments, Kubernetes, runbooks, AI, safety rules and FAQ.', s: 'toolbox.png' }],
  ['og-changelog', { k: 'Changelog', t: 'What is *new in DevDeck.*', d: 'Release notes and downloads for every version.', s: 'deployments.png' }],
  ['og-privacy', { k: 'Privacy & license', t: 'Your data *stays on your PC.*', d: 'No backend, no account, no telemetry. The full list of what DevDeck connects to.', s: 'clients.png' }]
]
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const port = 9700 + Math.floor(Math.random() * 200)
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'))
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' })
let list
for (let i = 0; i < 60; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.length) break } catch {} await sleep(200) }
const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0; const pend = new Map()
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } }
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })) })
await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false })
fs.mkdirSync(path.join(root, 'assets/og'), { recursive: true })
for (const [name, q] of pages) {
  const url = pathToFileURL(path.join(here, 'og.html')).href + '?' + new URLSearchParams(q).toString()
  await send('Page.navigate', { url }); await sleep(1200)
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(path.join(root, 'assets/og', name + '.png'), Buffer.from(shot.result.data, 'base64'))
  console.log('wrote assets/og/' + name + '.png')
}
ws.close(); chrome.kill(); process.exit(0)
