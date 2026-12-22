# stories.json Schema & Site Contract

Source of truth in the repo: `content/stories.json`, validated by
`src/build.mjs` (lines 13–26) and `npm.cmd test` (`src/test.mjs`). README.md
§ "Supply an article" is the human version of this file. If they ever disagree,
`build.mjs` wins.

## Record fields

| Field | Rule |
| --- | --- |
| `slug` | Unique, lowercase `^[a-z0-9-]+$`, stable forever (bookmarks) |
| `section` | One of `family`, `classroom`, `food-pharma`, `local`, `fine-print` |
| `headline` | Required. Absurd but 100% verifiable |
| `deck` | Optional one-sentence summary |
| `highlight` | Optional short exact substring of headline (yellow marker) |
| `author`, `date` | Optional byline / display date |
| `chain` | Display number string like `"07"`; next sequential for new stories |
| `cause`, `defect` | Required. The two ends of the chain. Begin with a 4-digit year when the story is a dated historical chain |
| `causeLabel`, `defectLabel` | Optional short stat labels for the lead graphic |
| `image` | **Must exist in `assets/`** or the build throws. Filename only, e.g. `court.webp` |
| `alt` | Accessible description of the image (illustration, not evidence) |
| `paragraphs` | Array of strings, one paragraph per entry. Supports `## heading`, `**bold**`, `*italic*`. Plain text otherwise |
| `sources` | Array of `{title, url, note?}`; `update` and `links[]` optional sub-links. Every link: title present, `http:`/`https:` only. **Published stories need ≥1 source; factual pieces need 3–5 primary** |
| `next` | Optional slug of the next article in a trail |
| `seriesPart` | Optional 1–4 for the 4-part Domino Chain (`src/series.mjs`) |
| `commentary` | `true` = opinion piece; flagged on card, page, and social image |
| `draft` | `true` only together with `preview: true`. Draft sources may lack URLs (unlinked notes) |
| `preview` | `true` = layout preview / unverified example, excluded from feed and `noindex`. `false` = publishable |
| `verified` | `true` **only after editorial verification**. Build does not fact-check |
| `receiptsTitle` | Usually `"The Receipts"` |

Validation that throws the build (`build.mjs:14-24`):
slug format/uniqueness → image exists → headline/cause/defect present →
non-preview needs non-empty paragraphs + sources → `draft && !preview` throws →
every source link title + valid http(s) URL.

Feed order = array order in `stories.json`: lead story first, then display
order. Inserting a new lead means inserting at index 0 — a deliberate user
decision, never automatic.

## Placeholder images for drafts

Drafts must still name an existing asset. Use a section placeholder and mark
`alt` accordingly; real editorial art is commissioned/generated at publish time:

| Section | Placeholder |
| --- | --- |
| `family` | `court.webp` |
| `classroom` | `school.webp` |
| `food-pharma` | `sugar.webp` |
| `local` | `house.webp` |
| `fine-print` | `speech.webp` |

## Existing inventory (dedupe before pitching — verify against live file)

| chain | slug | section | headline (short) | angle covered |
| --- | --- | --- | --- | --- |
| 01 | `sugar-research` | food-pharma | Sugar lobby paid $6,500 for a review | 1965 SRF → 1967 NEJM → school milk |
| 02 | `child-support` | family | Indiana family court math / Night 52 | Guideline 6 overnight cliff (seriesPart 1) |
| 03 | `housing-costs` | local | NYC room for two cars | Parking mandates, $67,500/space |
| 04 | `school-spending` | classroom | $17,619 per pupil | Spending vs NAEP reading |
| 05 | `assembly-line` | local | Ford's 90-minute car, $767/mo to sit still | Assembly line → auto debt (leadable) |
| 06 | `fort-wayne-remote-workers` | local | NE Indiana $125M READI / 186 cloudy days | Relocation incentives vs livability |
| 07 | `teacher-supplies` | classroom | Teacher's own credit card | 94% unreimbursed supplies (seriesPart 2) |
| 08 | `recess-law` | classroom | Florida's spontaneous-fun law | 20-min recess mandate (seriesPart 3) |
| 09 | `constitution-day` | fine-print | College stops Constitution handouts | Speech zones, $50k settlement (seriesPart 4) |
| 10 | `human-habitat` | family | Habitat protection vs blown-up homes | Commentary: family structure/burnout |

A new pitch on a covered topic needs a genuinely new angle or an explicit
sequel/rework decision from the user — never a silent duplicate.

## Draft format (.md) — the only agent draft output

Agents stage drafts as **markdown only** (`research/drafts/<slug>.md`); no
`.json` draft files. One file carries everything publish needs:

1. **YAML frontmatter** — `slug`, `section`, `chain`, `highlight`, `deck`,
   `cause`, `defect`, optional `causeLabel`/`defectLabel`, `image`, `alt`,
   optional `commentary: true`, optional `next`/`seriesPart` for sequels.
2. **Body** — metadata bar, `# Headline`, chain-bar line, lede, `##` beat
   subheads, punchline. One paragraph per blank-line-separated block.
3. **Receipts** — `> **THE RECEIPTS**` blockquote bullets; each bullet is
   `* **[Label](https://…):** pinpoint note` (link text = source title,
   target = fetched URL, note = page/table/§ + nominal-vs-adjusted).

Publish conversion (editor, Phase 6, automatically at the end of a verified
topic run — the topic request is the publish instruction): frontmatter →
record fields (headline from the `#` heading, `chain` recomputed as next
sequential from the live file); body blocks → `paragraphs[]`; receipt links
→ `sources[]` `{title, url, note}`; add `preview: false`,
`receiptsTitle: "The Receipts"`, `verified: true` after verifier passes.
Then `npm.cmd test` + `npm.cmd run build` in the same run.

## Style notes from the published stories

- Beats are `##` subheads (2–3 short paragraphs each), not numbered `**1.**` —
  map Origin→Rollout and Absurdity→Fallout into the two subheads.
- Key numbers and dollars are **bolded** inline.
- `sources[].note` carries the pinpoint (page, table row, "nominal dollars",
  "figures are inputs to a worksheet") — this precision is the brand.
- Fictional framing characters (e.g. "Greg") are flagged in the source note.
