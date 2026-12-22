import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const read = path => readFileSync('dist/' + path, 'utf8')
const files = new Set(readdirSync('dist', { recursive: true }).map(f => f.replaceAll('\\', '/')))
const manifest = JSON.parse(read('app.webmanifest'))
const worker = read('sw.js')
const resources = JSON.parse(worker.match(/assets=(\[.*?\]);/)[1])

function check(path) {
  const url = new URL(path, 'https://local.test')
  if (url.origin !== 'https://local.test') return
  const file = url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '')
  assert(files.has(file), 'Missing file or case mismatch: ' + file)
}

check(manifest.start_url)
for (const icon of manifest.icons) check(icon.src)
for (const path of resources) check(path)
const pages = [...files].filter(f => f.endsWith('.html'))
assert(pages.includes('404.html') && pages.includes('index.html'))
for (const file of pages) {
  const page = read(file)
  for (const match of page.matchAll(/(?:src|href)="(\/[^"]*)"/g)) check(match[1])
  const share = new URL(page.match(/property="og:image" content="([^"]+)"/)[1])
  check(share.pathname)
  const url = new URL(page.match(/property="og:url" content="([^"]+)"/)[1])
  assert.equal(share.origin, url.origin)
  check(url.pathname)
}
console.log('Checked', pages.length, 'pages, their share images and', resources.length, 'offline resources.')
