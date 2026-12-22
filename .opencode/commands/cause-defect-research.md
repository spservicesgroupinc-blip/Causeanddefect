---
description: Run a topic end-to-end for Cause & Defect — no intake questions, parallel primary-source scouts, adversarial verification, markdown draft, automatic publish, test+build. Just go.
agent: cause-defect-editor
---

Run the full Cause & Defect topic workflow to completion for this topic:

```text
$ARGUMENTS
```

If the topic above is empty, ask the user for one topic (one question only)
and stop until they answer. That is the only question you may ask.

Follow the `cause-defect-editor` workflow exactly. **Just go** — do not ask
intake questions and do not wait for a separate publish instruction; giving
the topic is the instruction to research, draft, verify, and publish:

1. Inventory `content/stories.json` for duplicates and section balance.
   Apply the editor's defaults silently (new angle on duplicates, named
   scope, factual unless explicitly opinion).
2. Dispatch `cd-scout` subagents **in parallel, one message**, one angle
   brief each (statute/guideline, money trail, fallout data, absurdity),
   with the exclusion list and the `cause-defect` skill.
3. Apply the skill's 4-criteria qualification filter; dedupe; log drops.
4. Send surviving pitches to `cd-verifier` for claim-by-claim re-fetch
   verification. Draft only APPROVED / APPROVED WITH CUTS pitches; a
   REJECTED pitch ends the run with a report, never a draft.
5. Have `cd-writer` stage one markdown draft `research/drafts/<slug>.md`
   (YAML frontmatter + body + linked receipts — all agent outputs are
   markdown, never JSON), validate its shape, and write the audit report
   `research/pitches-<date>.md`.
6. **Publish in the same run**: convert the `.md` to a record (next
   sequential chain from the live file), append to `content/stories.json`,
   run `npm.cmd test` and `npm.cmd run build`, fix mechanically or revert
   on failure. Then present the article, verifier verdict, published
   slug/chain, build results, gaps, and file paths in chat.

Do not commit, push, or deploy. Publishing to `content/stories.json` is part
of the run (steps above); no separate approval is needed or requested.
