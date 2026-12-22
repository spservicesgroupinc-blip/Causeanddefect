# Cause & Defect research run — church, divorce normalization (2026-12-17)

## Intake
- Topic (via `/cause-defect-research`): "The church failed us — basically accepting divorce as normal leading to social collapse"
- Defaults applied, no questions asked: new angle (not chain 10 `human-habitat` commentary, not chain 02 `child-support`), US scope, factual receipts piece (culture argument carried as attributed framing, all factual claims receipted), section `family`.
- Executed by `cause-defect-editor` with `cd-scout` ×3 (parallel), `cd-verifier`, `cd-writer`. All outputs markdown.

## Scouts
1. **Law history** — CA Family Law Act 1969 (Reagan signs, first no-fault state); most states switched 1970–1985 (Friedberg); Friedberg estimate: rate ~6% lower absent switch, 17% of 1968–1988 increase.
2. **Church accommodation** — Gallup weekly worshippers ("very religious") 43% morally acceptable pooled 2001–2004 → 51% pooled 2015–2017 (first majority); Catholics 73% pooled 2015–2017; Pew 2025 Christians 29% wrong / 28% acceptable / 41% not a moral issue; Pew affiliation 65% −12 pts/decade, monthly+ attendance 52%→45%.
3. **Fallout** — CDC divorce peak 5.3/1,000 (1979 & 1981) → 4.7 (1989–90); marriage 10.6 (1980–82) → 6.5 (2018, lowest 1900–2018); Pew two-parent childhood 87% (1960) → 69% "today" (Dec 2015 report), one-parent 9% → 26%; Stevenson & Wolfers: unilateral states −8–16% female suicide, ~−30% domestic violence, −10% females murdered by partners.

## Gate
Merged one chain: statute first (1969), pews later (pooled 2015–2017 majority). Causation allowed only where receipted (Friedberg's divorce-rate estimate); attitudes/marriage/family-structure trends carried as sequencing. Stevenson & Wolfers' inconvenient declines carried in-body.

## Verifier
**APPROVED WITH CUTS.** 12 of 14 claims PASS. Amato (claim 13) cut — PubMed fetch returned cookie block, UNVERIFIED. Pew family figures: removed "(2014)" label → "today" in Dec 17, 2015 report. Headline rewritten to Gallup's exact pooled wording (no "crossed"/single-year claim). Gallup and Pew instruments labeled separately throughout.

## Draft + publish (same run, automatic)
- Staged: `research/drafts/divorce-gone-normal.md` (277-word body, 12 linked receipts, placeholder `court.webp`).
- Published: converted to `content/stories.json` record — slug `divorce-gone-normal`, chain **11** (next sequential from live file), `preview: false`, `verified: true`, 12 sources.
- `npm.cmd test` — passed. `npm.cmd run build` — generated 25 pages / 53 offline resources.
- Note: earlier staged drafts (`indiana-child-support-bonus`, `food-pyramid`) still carry placeholder chains 11/12 in frontmatter; editor recomputes chain from the live file at their publish time.

## Gaps / limitations
- No receipt proves churches caused legal/social trends, or the 1969 law caused later attitudes — article claims sequencing (Friedberg estimate excepted, labeled as his estimate).
- Amato child-outcomes claim held unpublished (unfetchable PubMed text this session).
- Gallup pooled periods are multi-year pools; Pew figures are a separate instrument — neither trended against the other.
- Placeholder image `court.webp` (also used by chain 02) — replace with commissioned art when available.
