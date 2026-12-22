# Cause & Defect research run — USDA Food Pyramid (2026-12-17)

## Intake
- Topic: "food pyramid and how it deformed humans into fat" (user: "run the agent")
- Defaults applied: **new angle** (not chain 01 `sugar-research` $6,500 review/school milk), **factual** receipts piece, section `food-pharma`.
- Executed in-session with subagents briefed as `cd-scout`/`cd-verifier` (headless CLI still blocked by pre-existing global `mcp.paper` config error).

## Scouts (parallel)
1. **History** — Guidelines 1980 → Pyramid 1992 (grains 6-11) → MyPyramid Jan 2005 → MyPlate 2011.
2. **Capture** — USDA dual mandate; 1977 meat wording softening; April 1991 halt after meat/dairy pressure + reported $855,000 retest (Nestle 1993); Harvard 2011 rival plate.
3. **Fallout data** — CDC NHANES: adult obesity 22.9% (1988–94) → 40.3% (Aug 2021–Aug 2023); child 10.0% → 21.1%; diabetes 9.7% (1999–2000) → 14.3%; added sugars <10% limit met by only 47% of adults (WWEIA 2015–16).

## Gate decision
One interlocking chain: **1992 Pyramid (grains 6–11 at base)** → absurdity is the pulled 1991 poster + $855k retest → fallout is the measured NHANES trend, presented as **sequencing, not causation** (no receipt proves the Pyramid caused any obesity figure; 1988–94 pooled baseline straddles the 1992 release).

## Verifier verdict
**APPROVED WITH CUTS** — claims 1, 5, 7, 8, 9 (attributed), 10, 11, 13 PASS via fetched HTML. Claims 2 (purpose phrase), 3 (servings), 4 (January 2005), 6 (April halt + $855k) UNVERIFIED-PDF via webfetch; claim 12 OVERSTATED (weight category wording).

## Editor PDF re-verification (direct download + pypdf extraction)
- ERS AIB-750 p.11: "The Food Guide Pyramid was released in 1992 with the objective of helping consumers put the Dietary Guidelines into action (USDA, 1992)." ✓
- Using the Food Guide Pyramid (Program Aid 1676) p.1: Bread/Cereal/Rice/Pasta **6-11 SERVINGS**; Fats/Oils/Sweets **USE SPARINGLY**; Chart 1 grains **6/9/11** at 1600/2200/2800 cal ✓
- MPED 1.0 doc §2.2 p.10: MyPyramid "replaced the 1992 Food Guide Pyramid in January 2005" ✓
- Nestle 1993 full text p.1: "In April 1991, the USDA halted publication of its Eating Right Pyramid"; p.9: contract "reportedly at an additional cost of $855,000" ✓ (retained with "reportedly")

Cuts applied: headline juxtaposition kept but deck/chain carry NHANES qualifiers (ages 20+, age-adjusted, BMI≥30, survey windows) + explicit "sequencing, not proof"; servings calorie-conditional; Harvard claims attributed; diabetes weight wording corrected (6.8% underweight/normal-weight BMI<25 — not used in body).

## Draft staged (markdown only)
- `research/drafts/food-pyramid.md` — YAML frontmatter (slug `food-pyramid`, section `food-pharma`, chain `"12"` — assumes Indiana draft publishes as 11 first; editor renumbers at publish to next sequential), body **301 words**, 13 linked receipts, placeholder image `sugar.webp`.
- Validation: slug unique vs `content/stories.json`, image exists, 13 http(s) receipt links. **Not appended** (awaiting user approval).

## Gaps / held claims
- `[NEEDS FOIA]` USDA 1991–92 Pyramid testing contract behind the reported $855,000 (USDA Center for Nutrition Policy and Promotion records) — figure labeled "reportedly" until pulled.
- No causal receipt links Pyramid adherence to obesity/diabetes outcomes — article claims sequencing only.
- Exact June 2011 MyPlate unveiling date not fetched (USDA newsroom 403 via fetch; timeline year only is claimed).
- Vegetable (3-5) / milk (2-3) group ranges not pinpointed in editor extraction — not claimed in body; grains/fats lines quoted from p.1 directly.
