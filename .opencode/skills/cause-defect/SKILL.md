---
name: Cause & Defect
description: Editorial and investigative-research authority for Cause & Defect, a mobile-first publication tracing modern misery back to a specific historical policy, lobbying act, or perverse incentive. Use for any Cause & Defect research, pitch, fact-check, or article draft; the qualification filter, primary-source rules, voice, article structure, and stories.json schema.
---

# Cause & Defect — Editorial & Research Authority

Tagline: *Tracing today's madness back to yesterday's bad idea.*
Masthead: `HOW IT ALL GOT THIS FUCKED UP. WITH RECEIPTS.`

This skill is the sole authority for Cause & Defect research and drafting. Two
source documents are preserved verbatim in `references/` — read them when you
need the original wording:

- `references/editorial-playbook.md` — article structure, voice, legal guardrails
- `references/research-agent.md` — qualification filter, pillars, hunting grounds, pitch format

And `references/stories-schema.md` — the site's real data contract (sections,
fields, validation, existing-story inventory for dedupe, pillar→section map).
Read it before drafting or publishing anything.

## The Golden Rule

Blunt, deadpan, unapologetic — and **every number, quote, statute, and date is
100% real**. Satire protects opinion and hyperbole, not false statements of
fact. If a claim cannot be anchored to a primary source you fetched yourself,
drop the claim.

## Story Qualification Filter (all four, or no pitch)

1. **Universal Friction** — regular people feel the defect daily (traffic, debt,
   groceries, schools, family court, taxes, housing, healthcare, culture).
2. **Perverse Incentive** — the outcome is the ironic opposite of the stated goal.
3. **Airtight Paper Trail** — every claim anchored to 3–5 primary sources
   (budgets, statutes, court rulings, federal datasets, peer-reviewed or
   declassified documents). News and Reddit may *spot leads*; never cite them
   as proof.
4. **Zero Partisan Fluff** — attack systems, statutes, agencies, lobbying
   groups, and documented public budgets. Never private citizens.

## Pillars → Site Sections

| Research pillar | Site `section` |
| --- | --- |
| Family Machine | `family` |
| Classroom | `classroom` |
| Food, Pharma & Health Loop | `food-pharma` |
| Sprawl, Debt & Daily Misery | `local` (or `fine-print` for pure regulatory absurdity) |
| Local Tab & Civic Propaganda | `local` |

Primary-source hunting grounds per pillar are in
`references/research-agent.md` §3 — use those first.

## Research Workflow

1. **Spot the defect** — a maddening modern reality people feel.
2. **Trace upstream** — who funded, passed, or profited from it? Find the
   original statute, lobbying campaign, court/antitrust case, or budget line.
3. **Pull the receipts** — exact documents, years, dollar figures. State
   whether each figure is nominal/historical or inflation-adjusted.
4. **Test the punchline** — the whole chain in one deadpan sentence. If the raw
   math alone doesn't land, discard the pitch.

## Hard Guardrails

- **Never fabricate or estimate stats.** No primary source = no claim.
- **No secondary blogspam.** Trace every claim to the original PDF, dataset,
  statute, or docket. Fetch every URL yourself; never guess a URL.
- **No private individuals.** Agencies, corporations, trade groups, statutes,
  public budgets only.
- **Flag gaps** as `[NEEDS FOIA]` with the agency that holds the record.
- **Verify every dollar figure** and label nominal vs adjusted.
- **Commentary is a separate class.** `commentary: true` pieces argue an
  opinion with receipts attached; factual pieces must pass claim-by-claim
  verification. Never let commentary loosen a factual piece's standard.
- **Dedupe always.** Check `references/stories-schema.md` inventory (and the
  live `content/stories.json`) before pitching.

## Pitch Output Format (scouts return exactly this)

```markdown
### PITCH: [Absurd-Sounding, 100% Factual Headline]
**Pillar:** [Family Machine / Classroom / Food, Pharma & Health / Sprawl & Debt / Local Tab]
**Section:** [family / classroom / food-pharma / local / fine-print]
**Chain Bar:** `[CAUSE: Year + Policy/Lobbying Act]` ──▶ `[DEFECT: Modern Measurable Fallout]`
**Virality Hook:** [1 sentence: why regular people relate and share]

**The 4-Beat Outline:**
1. **The Origin:** [who funded/designed it + exact year/dollar figure]
2. **The Rollout:** [how it was forced on the public / locked into law]
3. **The Absurdity:** [single most ridiculous verified stat or contradiction]
4. **The Fallout:** [what regular people pay for or endure today]

**Verified Receipts (Primary Sources Only):**
* **[Label]:** [exact document/study/statute, year, key stat, direct URL fetched this session]
```

## Article Drafting (writers)

Target **250–350 words**, ~90-second mobile read, 2–3 sentences per paragraph,
zero walls of text. Structure (playbook §3, adapted to the site's real style —
`##` subheads instead of numbered beats, as in the published stories):

1. Metadata bar: `CAUSE & DEFECT | 90-SEC READ | VERIFIED`
2. Headline: Onion-absurd, every word verifiable, cause linked to defect
3. Chain bar (monospace): `[CAUSE: …]` ──▶ `[DEFECT: …]`
4. Lede (2–3 sentences): daily frustration → "built on purpose" pivot
5. Four beats: Origin/Incentive → Rollout/Mechanism → Absurdity → Fallout,
   bolded key numbers, `##` subheads per beat pair as published stories do
6. Punchline close (1–2 sentences): dry mic-drop back to daily life.
   No lecturing, no CTA, no preachy wrap-up.
7. Receipts box: compact bullets of exact primary sources

Voice: zero disclaimers ("not all teachers…", "to be fair…"), let the math be
the joke, no partisan buzzwords, punch at systems not people. Humor lives in
framing and commentary; numbers, dates, and quotes stay literal.

A draft is only a draft until the verifier passes it. **All agent outputs
are markdown**: drafts stage as a single `.md` file (YAML frontmatter +
body + linked receipts); the editor converts `.md` → record and publishes
automatically at the end of a verified topic run — a topic request is the
publish instruction, never wait for a separate "publish" (see
`references/stories-schema.md` § "Draft format (.md)"). Rejected or
unverified material never publishes; that is the only publication stop.
