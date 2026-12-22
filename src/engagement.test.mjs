import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import crypto from 'node:crypto'
import {pages} from './pages.mjs'

function createAppsScriptRuntime() {
  const sentEmails = []
  const logs = []
  const props = new Map()
  const cache = new Map()

  function makeSheet(name) {
    const rows = []
    const formats = []
    return {
      name,
      rows,
      formats,
      getLastRow: () => rows.length,
      getMaxRows: () => Math.max(rows.length, 20),
      setFrozenRows: () => {},
      setColumnWidth: () => {},
      appendRow(values) {
        rows.push([...values])
      },
      getRange(row, col, numRows = 1, numCols = 1) {
        return {
          getValue: () => (rows[row - 1] ? rows[row - 1][col - 1] ?? '' : ''),
          getValues: () => {
            const out = []
            for (let r = 0; r < numRows; r++) {
              const line = []
              for (let c = 0; c < numCols; c++) {
                line.push(rows[row - 1 + r]?.[col - 1 + c] ?? '')
              }
              out.push(line)
            }
            return out
          },
          setValues(matrix) {
            for (let r = 0; r < matrix.length; r++) {
              while (rows.length < row + r) rows.push([])
              for (let c = 0; c < matrix[r].length; c++) {
                rows[row - 1 + r][col - 1 + c] = matrix[r][c]
              }
            }
            return this
          },
          setBackground() { return this },
          setFontColor() { return this },
          setFontWeight() { return this },
          setFontFamily() { return this },
          setFontSize() { return this },
          setNumberFormat(fmt) { formats.push({row, col, numRows, numCols, fmt}); return this },
        }
      },
    }
  }

  const sheets = new Map([['Sheet1', makeSheet('Sheet1')]])
  const spreadsheet = {
    getId: () => 'sheet_test_123',
    getUrl: () => 'https://docs.google.com/spreadsheets/d/sheet_test_123/edit',
    getSheetByName: (n) => sheets.get(n) || null,
    getSheets: () => [...sheets.values()],
    insertSheet: (n) => {
      const s = makeSheet(n)
      sheets.set(n, s)
      return s
    },
    deleteSheet: (s) => sheets.delete(s.name),
  }

  const sandbox = {
    SpreadsheetApp: {
      getActiveSpreadsheet: () => spreadsheet,
      create: () => spreadsheet,
      openById: () => spreadsheet,
      getUi: () => { throw new Error('No UI in headless test') },
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => props.get(k) ?? null,
        setProperty: (k, v) => props.set(k, v),
      }),
    },
    LockService: {
      getScriptLock: () => ({
        waitLock: () => {},
        releaseLock: () => {},
      }),
    },
    CacheService: {
      getScriptCache: () => ({
        get: (k) => cache.get(k) ?? null,
        put: (k, v) => cache.set(k, v),
      }),
    },
    MailApp: {
      sendEmail: (opts) => sentEmails.push(opts),
    },
    Session: {
      getActiveUser: () => ({getEmail: () => 'owner@example.com'}),
      getEffectiveUser: () => ({getEmail: () => 'owner@example.com'}),
    },
    Utilities: {
      DigestAlgorithm: {SHA_256: 'sha256'},
      computeDigest: (_alg, str) => crypto.createHash('sha256').update(String(str)).digest(),
      base64EncodeWebSafe: (buf) => Buffer.from(buf).toString('base64url'),
      getUuid: () => crypto.randomUUID(),
    },
    ContentService: {
      MimeType: {JSON: 'application/json'},
      createTextOutput: (txt) => ({
        text: txt,
        setMimeType() { return this },
        getContent() { return txt },
      }),
    },
    Logger: {log: (m) => logs.push(m)},
    Date,
    Math,
    JSON,
    String,
    Number,
    Array,
    Error,
    RegExp,
  }

  const code = readFileSync('code.gs', 'utf8')
  vm.runInNewContext(code, sandbox, {filename: 'code.gs'})
  return {sandbox, sheets, sentEmails, logs}
}

test('code.gs setup initializes all four tabs and removes blank Sheet1', () => {
  const {sandbox, sheets} = createAppsScriptRuntime()
  const result = sandbox.setupCauseAndDefect()
  assert.equal(result.ok, true)
  assert.deepEqual([...sheets.keys()].sort(), ['Comments', 'Likes', 'Receipts', 'Subscribers'])
  assert.equal(sheets.get('Subscribers').rows[0][1], 'Email')
  assert.equal(sheets.get('Comments').rows[0][4], 'Comment')
})

test('code.gs newsletter signup sends a funny welcome email and deduplicates repeat signups', () => {
  const {sandbox, sentEmails, sheets} = createAppsScriptRuntime()
  sandbox.setupCauseAndDefect()

  const first = JSON.parse(
    sandbox.doPost({
      postData: {contents: JSON.stringify({action: 'subscribe', email: 'Reader@Example.com'})},
    }).getContent()
  )
  assert.equal(first.ok, true)
  assert.equal(first.alreadySubscribed, false)
  assert.equal(first.emailSent, true)
  assert.equal(sentEmails.length, 1)
  assert.equal(sentEmails[0].to, 'reader@example.com')
  assert.match(sentEmails[0].body, /gym membership/i)
  assert.match(sentEmails[0].htmlBody, /Voluntary paperwork/i)

  const duplicate = JSON.parse(
    sandbox.doPost({
      postData: {contents: JSON.stringify({action: 'subscribe', email: 'reader@example.com'})},
    }).getContent()
  )
  assert.equal(duplicate.ok, true)
  assert.equal(duplicate.alreadySubscribed, true)
  assert.equal(sentEmails.length, 1)
  assert.equal(sheets.get('Subscribers').rows.length, 2)
})

test('code.gs syncs likes, comments, neutralizes sheet formulas, and blocks honeypot spam', () => {
  const {sandbox, sheets} = createAppsScriptRuntime()
  sandbox.setupCauseAndDefect()

  // Like increment + decrement
  const like1 = JSON.parse(
    sandbox.doPost({postData: {contents: JSON.stringify({action: 'like', slug: 'sugar-research', delta: 1})}}).getContent()
  )
  const like2 = JSON.parse(
    sandbox.doPost({postData: {contents: JSON.stringify({action: 'like', slug: 'sugar-research', delta: 1})}}).getContent()
  )
  const unlike = JSON.parse(
    sandbox.doPost({postData: {contents: JSON.stringify({action: 'like', slug: 'sugar-research', delta: -1})}}).getContent()
  )
  assert.equal(like1.likes, 1)
  assert.equal(like2.likes, 2)
  assert.equal(unlike.likes, 1)

  // Comment with spreadsheet formula prefix
  const cmt = JSON.parse(
    sandbox.doPost({
      postData: {
        contents: JSON.stringify({
          action: 'comment',
          slug: 'sugar-research',
          name: '=HYPERLINK("http://evil")',
          body: '+1 great receipts <script>alert(1)</script>',
        }),
      },
    }).getContent()
  )
  assert.equal(cmt.ok, true)
  assert.equal(cmt.pending, false)
  // Stored in Google Sheet with neutralizing single-quote prefix
  assert.equal(sheets.get('Comments').rows[1][3].startsWith("'="), true)
  assert.equal(sheets.get('Comments').rows[1][4].startsWith("'+"), true)

  // Honeypot spam silently dropped without writing a row
  const spam = JSON.parse(
    sandbox.doPost({
      postData: {
        contents: JSON.stringify({
          action: 'comment',
          slug: 'sugar-research',
          name: 'Bot',
          body: 'Buy now!',
          website: 'http://spam.invalid',
        }),
      },
    }).getContent()
  )
  assert.equal(spam.ok, true)
  assert.equal(sheets.get('Comments').rows.length, 2)

  // GET engagement sync returns clean likes + comments (no emails leaked)
  const synced = JSON.parse(
    sandbox.doGet({parameter: {action: 'engagement', slug: 'sugar-research'}}).getContent()
  )
  assert.equal(synced.ok, true)
  assert.equal(synced.likes, 1)
  assert.equal(synced.comments.length, 1)
  assert.equal(synced.comments[0].name, '=HYPERLINK("http://evil")')
  assert.equal(synced.comments[0].body, '+1 great receipts <script>alert(1)</script>')
})

test('code.gs rejects non-http receipt links', () => {
  const {sandbox} = createAppsScriptRuntime()
  sandbox.setupCauseAndDefect()
  const bad = JSON.parse(
    sandbox.doPost({
      postData: {contents: JSON.stringify({action: 'receipts', url: 'javascript:alert(1)'})},
    }).getContent()
  )
  assert.equal(bad.ok, false)
})

test('pages.mjs wires apiEndpoint into article engagement, subscribe, and receipts pages', () => {
  const stories = JSON.parse(readFileSync('content/stories.json', 'utf8'))
  const api = 'https://script.google.com/macros/s/AKfycbTest123/exec'
  const built = pages(stories, {siteUrl: 'https://causeanddefect.com', apiEndpoint: api, receiptsEndpoint: '', subscribeEndpoint: ''})
  const articlePage = built.find((p) => p.path.startsWith('/article/')).html
  const subPage = built.find((p) => p.path === '/subscribe/').html
  const tipPage = built.find((p) => p.path === '/receipts/').html

  assert.equal(articlePage.includes(`data-api="${api}"`), true)
  assert.equal(articlePage.includes('data-like="'), true)
  assert.equal(articlePage.includes('data-comment-form'), true)
  assert.equal(articlePage.includes('<p class="story-byline reader-byline">By <b>Ryan Russell</b></p>'), true)
  const frontPage = built.find((p) => p.path === '/').html
  assert.equal(frontPage.includes('<p class="story-byline hero-byline">By <b>Ryan Russell</b></p>'), true)
  assert.equal(frontPage.includes('<p class="story-byline">By <b>Ryan Russell</b></p>'), true)
  assert.equal(subPage.includes(`data-endpoint="${api}"`), true)
  assert.equal(tipPage.includes(`data-endpoint="${api}"`), true)
})
