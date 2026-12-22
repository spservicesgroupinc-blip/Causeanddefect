/**
 * ============================================================================
 * CAUSE & DEFECT — Google Apps Script Backend (code.gs)
 * ============================================================================
 * Handles:
 *   1. One-click spreadsheet setup (Subscribers, Likes, Comments, Receipts tabs)
 *   2. Newsletter signups + funny welcome email via MailApp
 *   3. Article Like button sync (atomic counts per article slug)
 *   4. Article Comments sync (visitors read + post comments live on the site)
 *   5. Tip / Send Receipts submissions
 *
 * SETUP INSTRUCTIONS (2 minutes):
 *   1. Open Google Sheets and create a blank sheet (or go to script.google.com).
 *      If starting from a Sheet: Extensions -> Apps Script.
 *   2. Delete any default code and paste this entire file into Code.gs, then Save.
 *   3. In the toolbar, select `setupCauseAndDefect` and click Run.
 *      Approve the permissions prompt (Sheets + MailApp).
 *      (It automatically builds and formats all 4 tabs for you!)
 *   4. Click Deploy -> New deployment -> Select type: Web app.
 *      - Description: Cause & Defect Site Sync
 *      - Execute as: Me
 *      - Who has access: Anyone
 *      Click Deploy and copy the Web App URL (ends in /exec).
 *   5. Paste that URL into your site's `content/settings.json` as `"apiEndpoint"`:
 *        {
 *          "siteUrl": "https://causeanddefect.com",
 *          "apiEndpoint": "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec",
 *          "receiptsEndpoint": "",
 *          "subscribeEndpoint": ""
 *        }
 *      Rebuild/deploy your site — Subscribe, Send Receipts, Likes, and Comments
 *      will all sync automatically!
 * ============================================================================
 */

const CONFIG = {
  SITE_NAME: 'Cause & Defect',
  SITE_URL: 'https://causeanddefect.com',
  PUBLISHER: 'Ryan Russell',
  // Set to false if you want to manually approve comments in the Comments sheet
  // (change Status from "pending" to "approved") before they appear on the site.
  AUTO_APPROVE_COMMENTS: true,
  // Set to true to email yourself whenever a reader submits a tip or comment.
  NOTIFY_OWNER_ON_RECEIPT: false,
  NOTIFY_OWNER_ON_COMMENT: false,
  // Maximum comments returned per article on GET
  MAX_COMMENTS_PER_ARTICLE: 200,
  // Tab names created by setupCauseAndDefect()
  SHEETS: {
    SUBSCRIBERS: 'Subscribers',
    LIKES: 'Likes',
    COMMENTS: 'Comments',
    RECEIPTS: 'Receipts',
  },
};

/**
 * Adds a custom "Cause & Defect" menu when bound to a Google Sheet.
 */
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('Cause & Defect')
      .addItem('Run Initial Setup', 'setupCauseAndDefect')
      .addItem('Send Test Funny Welcome Email', 'testWelcomeEmail')
      .addToUi();
  } catch (err) {
    // Running standalone (not bound to a Sheet UI) — safe to ignore.
  }
}

/**
 * ONE-CLICK SETUP:
 * Creates (or reuses) the spreadsheet and initializes all 4 tabs with
 * formatted headers, column widths, frozen rows, and plain-text protection.
 */
function setupCauseAndDefect() {
  const ss = getOrCreateSpreadsheet_();
  const specs = [
    {
      name: CONFIG.SHEETS.SUBSCRIBERS,
      headers: ['Timestamp', 'Email', 'Source', 'WelcomeEmailSent', 'Status'],
      widths: [185, 280, 140, 145, 110],
      plainTextCols: [2, 3, 5],
    },
    {
      name: CONFIG.SHEETS.LIKES,
      headers: ['Slug', 'Likes', 'UpdatedAt'],
      widths: [280, 100, 185],
      plainTextCols: [1],
    },
    {
      name: CONFIG.SHEETS.COMMENTS,
      headers: ['ID', 'Timestamp', 'Slug', 'Author', 'Comment', 'Status'],
      widths: [160, 185, 220, 180, 480, 110],
      plainTextCols: [1, 3, 4, 5, 6],
    },
    {
      name: CONFIG.SHEETS.RECEIPTS,
      headers: ['Timestamp', 'DocumentURL', 'Context', 'Email', 'Status'],
      widths: [185, 340, 400, 240, 110],
      plainTextCols: [2, 3, 4, 5],
    },
  ];

  specs.forEach(function (spec) {
    let sheet = ss.getSheetByName(spec.name);
    if (!sheet) {
      sheet = ss.insertSheet(spec.name);
    }

    const headerRange = sheet.getRange(1, 1, 1, spec.headers.length);
    const existingFirstCell = String(sheet.getRange(1, 1).getValue() || '').trim();
    if (!existingFirstCell) {
      headerRange.setValues([spec.headers]);
    }

    headerRange
      .setBackground('#111111')
      .setFontColor('#f7f5f0')
      .setFontWeight('bold')
      .setFontFamily('Arial')
      .setFontSize(10);
    sheet.setFrozenRows(1);

    spec.widths.forEach(function (width, idx) {
      sheet.setColumnWidth(idx + 1, width);
    });

    // Format user-supplied text columns as plain text (@) to prevent formula execution.
    const maxRows = Math.max(sheet.getMaxRows(), 2);
    spec.plainTextCols.forEach(function (colIdx) {
      sheet.getRange(2, colIdx, maxRows - 1, 1).setNumberFormat('@');
    });
  });

  // Remove the default empty "Sheet1" if we created our own tabs cleanly.
  const defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > specs.length && defaultSheet.getLastRow() === 0) {
    ss.deleteSheet(defaultSheet);
  }

  const url = ss.getUrl();
  Logger.log('Cause & Defect backend ready! Spreadsheet URL: ' + url);
  return { ok: true, spreadsheetUrl: url, spreadsheetId: ss.getId() };
}

/**
 * Sends a test copy of the funny welcome email to the script owner's Gmail.
 */
function testWelcomeEmail() {
  const me = Session.getActiveUser().getEmail() || Session.getEffectiveUser().getEmail();
  if (!me) {
    throw new Error('Could not detect your Google account email. Pass an address to sendFunnyWelcomeEmail_("you@example.com").');
  }
  sendFunnyWelcomeEmail_(me);
  Logger.log('Sent test welcome email to ' + me);
}

/**
 * HTTP GET handler:
 *   ?action=engagement&slug=<article-slug>  -> returns likes + approved comments
 *   ?action=counts                          -> returns all article like/comment totals
 *   ?action=health                          -> health check
 */
function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    const action = String(params.action || 'health').trim().toLowerCase();

    if (action === 'engagement') {
      const slug = validateSlug_(params.slug);
      if (!slug) {
        return jsonResponse_({ ok: false, error: 'Invalid article slug.' });
      }
      return jsonResponse_(getArticleEngagement_(slug));
    }

    if (action === 'counts') {
      return jsonResponse_({ ok: true, counts: getAllCounts_() });
    }

    return jsonResponse_({
      ok: true,
      service: 'cause-and-defect',
      status: 'ready',
      autoApproveComments: CONFIG.AUTO_APPROVE_COMMENTS,
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: 'Server error while reading data.' });
  }
}

/**
 * HTTP POST handler:
 * Accepts JSON (sent with Content-Type: text/plain;charset=utf-8 to avoid
 * browser CORS preflight, or application/json) as well as form parameters.
 *
 * Supported payloads:
 *   { action: "subscribe", email }
 *   { action: "like", slug, delta: 1 | -1 }
 *   { action: "comment", slug, name, body, website }
 *   { action: "receipts", url, context, email }
 */
function doPost(e) {
  try {
    const payload = parsePostBody_(e);
    const action = inferAction_(payload);

    if (action === 'subscribe') {
      return jsonResponse_(handleSubscribe_(payload));
    }
    if (action === 'like') {
      return jsonResponse_(handleLike_(payload));
    }
    if (action === 'comment') {
      return jsonResponse_(handleComment_(payload));
    }
    if (action === 'receipts') {
      return jsonResponse_(handleReceipt_(payload));
    }

    return jsonResponse_({ ok: false, error: 'Unknown action.' });
  } catch (err) {
    Logger.log('doPost error: ' + err);
    return jsonResponse_({ ok: false, error: 'Request could not be processed.' });
  }
}

/* --------------------------------------------------------------------------
 * ACTION HANDLERS
 * -------------------------------------------------------------------------- */

function handleSubscribe_(payload) {
  // Silent honeypot check for bots
  if (String(payload.website || '').trim()) {
    return { ok: true, message: 'You are on the list.' };
  }

  const email = sanitizeEmail_(payload.email);
  if (!email) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  const source = trimClean_(payload.source || 'site', 80);

  return withScriptLock_(function () {
    const sheet = getSheet_(CONFIG.SHEETS.SUBSCRIBERS);
    const existingRow = findSubscriberRow_(sheet, email);

    if (existingRow > 0) {
      return {
        ok: true,
        alreadySubscribed: true,
        emailSent: false,
        message: 'Good news: you are already on the list. No duplicate paperwork required.',
      };
    }

    let emailSent = false;
    try {
      sendFunnyWelcomeEmail_(email);
      emailSent = true;
    } catch (mailErr) {
      Logger.log('Welcome email failed for ' + email + ': ' + mailErr);
    }

    sheet.appendRow([
      new Date().toISOString(),
      safeSheetCell_(email),
      safeSheetCell_(source),
      emailSent ? 'yes' : 'failed',
      'active',
    ]);

    return {
      ok: true,
      alreadySubscribed: false,
      emailSent: emailSent,
      message: emailSent
        ? 'You are in. Check your inbox for a mildly concerning welcome email.'
        : 'You are subscribed. Welcome email delivery is queued.',
    };
  });
}

function handleLike_(payload) {
  const slug = validateSlug_(payload.slug);
  if (!slug) {
    return { ok: false, error: 'Invalid article slug.' };
  }

  const rawDelta = Number(payload.delta);
  const delta = rawDelta === -1 ? -1 : 1;

  return withScriptLock_(function () {
    const sheet = getSheet_(CONFIG.SHEETS.LIKES);
    const lastRow = sheet.getLastRow();
    const now = new Date().toISOString();

    if (lastRow >= 2) {
      const rows = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
      for (let i = 0; i < rows.length; i++) {
        if (String(rows[i][0]).trim() === slug) {
          const current = Math.max(0, Number(rows[i][1]) || 0);
          const nextCount = Math.max(0, current + delta);
          sheet.getRange(i + 2, 2, 1, 2).setValues([[nextCount, now]]);
          return { ok: true, slug: slug, likes: nextCount };
        }
      }
    }

    const initialCount = delta > 0 ? 1 : 0;
    sheet.appendRow([safeSheetCell_(slug), initialCount, now]);
    return { ok: true, slug: slug, likes: initialCount };
  });
}

function handleComment_(payload) {
  // Silent honeypot check for spam bots
  if (String(payload.website || '').trim()) {
    return { ok: true, pending: true, message: 'Comment received.' };
  }

  const slug = validateSlug_(payload.slug);
  if (!slug) {
    return { ok: false, error: 'Invalid article slug.' };
  }

  const name = trimClean_(payload.name, 60);
  const body = trimClean_(payload.body, 1500);

  if (name.length < 1) {
    return { ok: false, error: 'Please add a display name.' };
  }
  if (body.length < 2) {
    return { ok: false, error: 'Please write a comment before posting.' };
  }

  // Lightweight duplicate-submit throttle (60 seconds)
  const cache = CacheService.getScriptCache();
  const dedupeKey =
    'c_' +
    Utilities.base64EncodeWebSafe(
      Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, slug + '|' + name + '|' + body)
    ).slice(0, 40);
  if (cache.get(dedupeKey)) {
    return { ok: false, error: 'That comment was just posted. Give it a moment.' };
  }
  cache.put(dedupeKey, '1', 60);

  const id = 'cmt_' + Utilities.getUuid().replace(/-/g, '').slice(0, 12);
  const createdAt = new Date().toISOString();
  const status = CONFIG.AUTO_APPROVE_COMMENTS ? 'approved' : 'pending';

  return withScriptLock_(function () {
    const sheet = getSheet_(CONFIG.SHEETS.COMMENTS);
    sheet.appendRow([
      safeSheetCell_(id),
      createdAt,
      safeSheetCell_(slug),
      safeSheetCell_(name),
      safeSheetCell_(body),
      status,
    ]);

    if (CONFIG.NOTIFY_OWNER_ON_COMMENT) {
      notifyOwner_('New Cause & Defect comment on ' + slug, name + ' wrote:\n\n' + body);
    }

    return {
      ok: true,
      pending: status !== 'approved',
      comment: {
        id: id,
        slug: slug,
        name: name,
        body: body,
        createdAt: createdAt,
      },
    };
  });
}

function handleReceipt_(payload) {
  if (String(payload.website || '').trim()) {
    return { ok: true, message: 'Tip received. Thank you.' };
  }

  const url = trimClean_(payload.url, 2000);
  if (!/^https?:\/\/\S+$/i.test(url)) {
    return { ok: false, error: 'Please include a valid http:// or https:// document link.' };
  }

  const context = trimClean_(payload.context || '', 4000);
  const email = payload.email ? sanitizeEmail_(payload.email) : '';
  if (payload.email && !email) {
    return { ok: false, error: 'Optional email address is not valid.' };
  }

  return withScriptLock_(function () {
    const sheet = getSheet_(CONFIG.SHEETS.RECEIPTS);
    sheet.appendRow([
      new Date().toISOString(),
      safeSheetCell_(url),
      safeSheetCell_(context),
      safeSheetCell_(email),
      'new',
    ]);

    if (CONFIG.NOTIFY_OWNER_ON_RECEIPT) {
      notifyOwner_(
        'New Cause & Defect receipt tip',
        'Document: ' + url + '\n\nNotes: ' + (context || '(none)') + '\nFrom: ' + (email || '(anonymous)')
      );
    }

    return { ok: true, message: 'Tip received. Our red pen is already uncapped.' };
  });
}

/* --------------------------------------------------------------------------
 * READ HELPERS (Publicly Safe — Never Exposes Emails)
 * -------------------------------------------------------------------------- */

function getArticleEngagement_(slug) {
  const likesSheet = getSheet_(CONFIG.SHEETS.LIKES);
  let likes = 0;

  const likeRows = likesSheet.getLastRow();
  if (likeRows >= 2) {
    const data = likesSheet.getRange(2, 1, likeRows - 1, 2).getValues();
    for (let i = 0; i < data.length; i++) {
      if (String(data[i][0]).trim() === slug) {
        likes = Math.max(0, Number(data[i][1]) || 0);
        break;
      }
    }
  }

  const commentsSheet = getSheet_(CONFIG.SHEETS.COMMENTS);
  const comments = [];
  const commentRows = commentsSheet.getLastRow();

  if (commentRows >= 2) {
    const rows = commentsSheet.getRange(2, 1, commentRows - 1, 6).getValues();
    for (let i = rows.length - 1; i >= 0; i--) {
      const rowSlug = String(rows[i][2]).trim();
      const rowStatus = String(rows[i][5]).trim().toLowerCase();
      if (rowSlug === slug && rowStatus === 'approved') {
        comments.push({
          id: stripSafePrefix_(rows[i][0]),
          createdAt: toIsoString_(rows[i][1]),
          name: stripSafePrefix_(rows[i][3]),
          body: stripSafePrefix_(rows[i][4]),
        });
        if (comments.length >= CONFIG.MAX_COMMENTS_PER_ARTICLE) break;
      }
    }
  }

  return {
    ok: true,
    slug: slug,
    likes: likes,
    comments: comments,
  };
}

function getAllCounts_() {
  const counts = {};

  const likesSheet = getSheet_(CONFIG.SHEETS.LIKES);
  if (likesSheet.getLastRow() >= 2) {
    const rows = likesSheet.getRange(2, 1, likesSheet.getLastRow() - 1, 2).getValues();
    rows.forEach(function (r) {
      const slug = String(r[0]).trim();
      if (!slug) return;
      counts[slug] = counts[slug] || { likes: 0, comments: 0 };
      counts[slug].likes = Math.max(0, Number(r[1]) || 0);
    });
  }

  const commentsSheet = getSheet_(CONFIG.SHEETS.COMMENTS);
  if (commentsSheet.getLastRow() >= 2) {
    const rows = commentsSheet.getRange(2, 1, commentsSheet.getLastRow() - 1, 6).getValues();
    rows.forEach(function (r) {
      const slug = String(r[2]).trim();
      const status = String(r[5]).trim().toLowerCase();
      if (!slug || status !== 'approved') return;
      counts[slug] = counts[slug] || { likes: 0, comments: 0 };
      counts[slug].comments += 1;
    });
  }

  return counts;
}

/* --------------------------------------------------------------------------
 * FUNNY WELCOME EMAIL
 * -------------------------------------------------------------------------- */

function sendFunnyWelcomeEmail_(recipientEmail) {
  const subjects = [
    'Welcome to Cause & Defect (Please Do Not Forward to Your HOA)',
    'Congratulations: You Voluntarily Subscribed to Public Records',
    'Welcome to Cause & Defect — Receipts Enclosed, Sympathy Out of Stock',
  ];
  const subject = subjects[Math.floor(Math.random() * subjects.length)];

  const plainBody = [
    'CAUSE & DEFECT',
    'Tracing today\'s madness back to yesterday\'s bad idea.',
    '------------------------------------------------------------',
    '',
    'Well, look at you. Voluntary paperwork.',
    '',
    'Against the advice of at least three blue-ribbon committees and a $400,000',
    'consulting study that recommended "further study," you just subscribed to',
    'Cause & Defect.',
    '',
    'Here is what you just signed up for:',
    '  1. Investigations backed by actual public records, statutes, and footnotes.',
    '  2. Basic arithmetic applied to budgets that clearly hoped nobody would check.',
    '  3. Zero pop-up wheel-of-fortune discount codes or 14-part "thought leadership" threads.',
    '',
    'Content advisory: Future emails may contain city council minutes, suspiciously',
    'round consulting fees, and the sudden urge to ask your local school board a',
    'follow-up question during the 3-minute public comment window.',
    '',
    'Read the latest investigations: ' + CONFIG.SITE_URL,
    'Got a weird budget line item or FOIA doc? Send receipts: ' + CONFIG.SITE_URL + '/receipts/',
    '',
    'If you ever want off the list, just reply "UNSUBSCRIBE" and we will remove you',
    'roughly 45 days faster than it takes to cancel a gym membership.',
    '',
    '-- ' + CONFIG.PUBLISHER + ', ' + CONFIG.SITE_NAME,
  ].join('\n');

  const htmlBody = [
    '<div style="background:#f7f5f0;padding:28px 16px;font-family:Georgia,serif;color:#111111;">',
    '  <div style="max-width:600px;margin:0 auto;background:#f7f5f0;border:2px solid #111111;padding:28px;">',
    '    <div style="font-family:monospace;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#d61f26;font-weight:bold;border-bottom:1px solid #111111;padding-bottom:10px;margin-bottom:20px;">',
    '      OFFICIAL RECEIPT OF SUBSCRIPTION &nbsp;&bull;&nbsp; NO REFUNDS (IT&rsquo;S FREE)',
    '    </div>',
    '    <h1 style="margin:0 0 14px;font-size:30px;line-height:1.08;color:#111111;">',
    '      Well, look at you. <span style="background:#fff066;padding:0 4px;">Voluntary paperwork.</span>',
    '    </h1>',
    '    <p style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;margin:0 0 16px;color:#222222;">',
    '      Against the advice of at least three blue-ribbon committees and a $400,000 consulting study that recommended &ldquo;further study,&rdquo; you just subscribed to <strong>' + escapeHtml_(CONFIG.SITE_NAME) + '</strong>.',
    '    </p>',
    '    <div style="background:#efece4;border-left:3px solid #d61f26;padding:16px 18px;margin:20px 0;font-family:monospace;font-size:13px;line-height:1.65;color:#111111;">',
    '      <strong>WHAT TO EXPECT IN YOUR INBOX:</strong><br>',
    '      &bull; Investigations backed by actual public records &amp; linked receipts.<br>',
    '      &bull; Basic arithmetic applied to budgets that hoped nobody would check.<br>',
    '      &bull; Zero hustle-bro newsletters, zero crypto tips, zero sympathy.',
    '    </div>',
    '    <p style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;margin:0 0 22px;color:#333333;">',
    '      <em>Content advisory:</em> Side effects include reading footnotes for fun and suddenly knowing way too much about municipal parking minimums.',
    '    </p>',
    '    <p style="margin:0 0 24px;">',
    '      <a href="' + escapeHtml_(CONFIG.SITE_URL) + '" style="display:inline-block;background:#111111;color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;font-weight:bold;font-size:14px;padding:12px 20px;">Read the latest investigations &rarr;</a>',
    '      &nbsp;',
    '      <a href="' + escapeHtml_(CONFIG.SITE_URL + '/receipts/') + '" style="display:inline-block;border:1.5px solid #d61f26;color:#d61f26;text-decoration:none;font-family:Arial,sans-serif;font-weight:bold;font-size:14px;padding:10px 16px;">Send receipts</a>',
    '    </p>',
    '    <div style="border-top:1px solid #bdbbb6;padding-top:14px;font-family:Arial,sans-serif;font-size:12px;line-height:1.5;color:#555555;">',
    '      Want out? Reply <strong>UNSUBSCRIBE</strong> and we will remove you roughly 45 days faster than it takes to cancel a gym membership.<br>',
    '      &mdash; ' + escapeHtml_(CONFIG.PUBLISHER) + ', ' + escapeHtml_(CONFIG.SITE_NAME),
    '    </div>',
    '  </div>',
    '</div>',
  ].join('\n');

  MailApp.sendEmail({
    to: recipientEmail,
    subject: subject,
    body: plainBody,
    htmlBody: htmlBody,
    name: CONFIG.SITE_NAME,
  });
}

/* --------------------------------------------------------------------------
 * INTERNAL UTILITIES & SECURITY HELPERS
 * -------------------------------------------------------------------------- */

function getOrCreateSpreadsheet_() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;

  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty('SPREADSHEET_ID');
  if (savedId) {
    try {
      return SpreadsheetApp.openById(savedId);
    } catch (err) {
      // Saved sheet was deleted — create a fresh one below.
    }
  }

  const created = SpreadsheetApp.create(CONFIG.SITE_NAME + ' — Site Backend');
  props.setProperty('SPREADSHEET_ID', created.getId());
  return created;
}

function getSheet_(name) {
  const ss = getOrCreateSpreadsheet_();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    setupCauseAndDefect();
    sheet = ss.getSheetByName(name);
  }
  return sheet;
}

function withScriptLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function parsePostBody_(e) {
  if (e && e.postData && e.postData.contents) {
    const raw = String(e.postData.contents).trim();
    if (raw.charAt(0) === '{') {
      return JSON.parse(raw);
    }
  }
  return (e && e.parameter) || {};
}

function inferAction_(payload) {
  if (payload.action) return String(payload.action).trim().toLowerCase();
  if (payload.url) return 'receipts';
  if (payload.body !== undefined) return 'comment';
  if (payload.delta !== undefined) return 'like';
  if (payload.email) return 'subscribe';
  return '';
}

function findSubscriberRow_(sheet, email) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  const target = email.toLowerCase();
  const values = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
  for (let i = 0; i < values.length; i++) {
    if (stripSafePrefix_(values[i][0]).toLowerCase() === target) {
      return i + 2;
    }
  }
  return -1;
}

function validateSlug_(value) {
  const s = String(value || '').trim().toLowerCase();
  return /^[a-z0-9-]{1,120}$/.test(s) ? s : '';
}

function sanitizeEmail_(value) {
  const s = String(value || '').trim().toLowerCase();
  if (!s || s.length > 254 || /[\r\n]/.test(s)) return '';
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) ? s : '';
}

function trimClean_(value, maxLen) {
  return String(value || '')
    .replace(/\r\n/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, maxLen);
}

// Neutralize Google Sheets formula injection (=, +, -, @, tab, CR)
function safeSheetCell_(value) {
  const s = String(value || '');
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function stripSafePrefix_(value) {
  const s = String(value || '');
  return s.length > 1 && s.charAt(0) === "'" && /^[=+\-@\t\r]/.test(s.charAt(1))
    ? s.slice(1)
    : s;
}

function toIsoString_(val) {
  if (val instanceof Date) return val.toISOString();
  return String(val || '');
}

function escapeHtml_(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function notifyOwner_(subject, body) {
  try {
    const owner = Session.getEffectiveUser().getEmail();
    if (owner) {
      MailApp.sendEmail(owner, subject, body);
    }
  } catch (err) {
    Logger.log('Owner notification skipped: ' + err);
  }
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
