# Research staging area

Output of the local Cause & Defect research swarm (`.opencode/agents/`).
**All agent outputs are markdown** — no JSON drafts. The only JSON the
workflow touches is the site's own `content/stories.json`, written when a
verified topic run publishes at its end (a topic request is the publish
instruction; no separate approval step).

- `pitches-<YYYY-MM-DD>.md` — audit trail for a run: intake answers/defaults,
  scout pitches, qualification-gate scores, verifier claim-table summary,
  dropped pitches, `[NEEDS FOIA]` gaps, limitations. Safe to commit.
- `drafts/<slug>.md` — staged article draft: YAML frontmatter (slug,
  section, chain, cause/defect, image, …) + article body + linked receipts.
  **Gitignored** (`research/drafts/`): the staged `.md` stays local; at the
  end of a verified run the editor converts it into a published
  `content/stories.json` record (see the `cause-defect` skill's
  `references/stories-schema.md` § "Draft format (.md)").

Run a topic with `/cause-defect-research <topic>` from the repo root, or by
selecting the `cause-defect-editor` agent and giving it a topic.
