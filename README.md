# Cause & Defect

Cause & Defect is a mobile-first investigative publication. The static build includes section pages, article source notes, search, local bookmarks, offline reading, and generated social cards.

The site contains twelve articles with linked receipts, including the four-part Domino Chain. Set `commentary` to true to identify an opinion piece on its card, article page and social image. The tip and subscription forms are still in preview mode.

## Deploy on Vercel

[Import this repository](https://vercel.com/new/import?s=https%3A%2F%2Fgithub.com%2Fspservicesgroupinc-blip%2Fcause-and-defect) or select the existing GitHub repository in Vercel. Use the repository root and the Other framework preset. The source of truth for install, test, build, output directory, trailing slashes, and PWA headers is [vercel.json](vercel.json).

- Node.js 24.x and npm with optional dependencies enabled for native canvas rendering.
- No required secrets or custom environment variables.
- The build uses the Vercel deployment URL for preview social cards and the production domain for production cards. Outside Vercel, it uses the configured site URL.
- The publish directory is `dist`. Do not add a catch-all rewrite. Each page has its own HTML and metadata.
- Local preview at http://127.0.0.1:4186/ after startup. The optional PORT variable applies only to this local server.

## Run it

Use Node.js 24.x and npm. From this folder in PowerShell, run the following commands.

```powershell
npm.cmd ci
npm.cmd run dev
```

If the preview is already running, just use `npm.cmd run build` after edits. Refresh the page. Close and reopen all tabs for this site to activate a waiting offline update. Run `npm.cmd test` for template and navigation checks.

## Supply an article

For new illustrations, follow the [artwork guide for agents](ARTWORK.md). It includes published examples, a reusable image prompt, export settings and mobile crop checks.

The editor can send a headline, a one-sentence summary, a section, the cause and outcome, the article text, and a list of document titles and direct links. Include a preferred image and credit, byline, date, and related story if available.

To enter it directly, copy a record in [stories.json](content/stories.json). Put the lead first, then the feed in display order. Place the image in `assets/`. Use plain text in JSON strings. Paragraphs support ## section headings, **bold** and *italic* text. Use a separate entry in `paragraphs` for each paragraph.

| Field | What to enter |
| --- | --- |
| slug | Unique lowercase words with hyphens. Keep it stable for bookmarks. |
| section | family, classroom, food-pharma, local, or fine-print |
| headline, deck | Headline and optional summary |
| highlight | Optional short exact text from the headline for the yellow marker |
| author, date | Optional byline and display date |
| chain | Display number such as 01 |
| cause, defect | The two ends of the chain. Begin each with a four-digit year to show dates on the lead graphic. |
| image, alt | Filename in assets and its accessible description |
| paragraphs | Array of strings |
| sources | Array of objects with title and url. Use direct public HTTP or HTTPS links. |
| next | Optional slug for the next article in the trail |
| seriesPart | Optional number 1 to 4 for the Domino Chain. Each part links to the next published part unless next is set. |
| draft | Keep both draft and preview true for a local article with unlinked notes. Remove draft and supply source URLs before publication. |
| preview | Set to false when approved for publication. Text and sources are required. |
| verified | Set to true only after editorial verification. The build does not fact-check documents. |

Once the first article is published, the build automatically excludes the samples. Until then preview pages request no indexing. Never put confidential drafts into a public build. The offline reader downloads the visible collection and its artwork on first use.

## Research agent (local)

An editor-in-chief agent and its subagent swarm live in [.opencode/](.opencode/agents/cause-defect-editor.md). Open this folder as the project, then run `/cause-defect-research <topic>` (for example `/cause-defect-research Indiana child support`). The editor checks `stories.json` for duplicates, applies defaults without asking questions, dispatches `cd-scout` subagents in parallel to hunt primary sources, gates pitches through the qualification filter, sends survivors to `cd-verifier` for claim-by-claim re-fetching, has `cd-writer` stage a markdown draft under `research/drafts/`, and — all in the same run — converts verified drafts into `content/stories.json`, then runs `npm.cmd test` and the build. All agent outputs are markdown, never JSON; the topic request itself is the publish instruction, with no separate approval step. The run's audit trail lands in `research/pitches-<date>.md`. Editorial rules and the research spec are in the `cause-defect` skill (`.opencode/skills/cause-defect/`), sourced from the playbook and research-agent documents kept in its `references/` folder.

## Forms and hosting

[Settings](content/settings.json) contains the intended public URL for social cards and two optional form endpoints. Both endpoints are blank. Previewing a form only shows its contents on the page. To enable delivery, supply a POST endpoint for each form that accepts JSON and returns HTTP success with `{"ok":true}`. Tips send url, context and email. Subscriptions send email. The endpoint must handle validation, abuse prevention and delivery. Keep credentials out of the site files.

The build produces the static site in `dist/`, including the manifest, worker, icons and social preview images. Host that folder at the root of an HTTPS origin with directory index support. The included preview server is local only. The fallback URL assumes causeanddefect.com. The repository does not configure domain ownership or live form services.

The Ground Rules, advisory and four-part outline are in `src/series.mjs`. The four series entries use the seriesPart values in stories.json. The illustrations are AI-generated editorial artwork, separate from evidence. Newsreader, Inter and JetBrains Mono are served locally. Their licenses and the Lucide icon license are included in the build.
