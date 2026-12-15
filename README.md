# MilestoneProof

Evidence-based milestone verification on GenLayer. A builder registers a
milestone with fixed acceptance criteria and a public evidence URL. Anyone can
trigger verification: GenLayer validators independently fetch the evidence,
judge it against the criteria with an LLM, and reach consensus on one verdict
label, ACCEPTED, REJECTED, or INCONCLUSIVE. The verdict, attempt count, and
verification count are stored on-chain, so a grant program, bounty board, or
builder cohort can run its whole milestone workflow in public instead of in a
spreadsheet and a chat thread.

## The central workflow

1. Create milestone: title, acceptance criteria, evidence URL. Criteria are
   fixed at creation and hashed, so the goalposts cannot move later.
2. Verify: validators fetch the evidence page, treat it as untrusted data
   (instructions embedded in the page are ignored), and agree on a verdict.
3. Re-submit: if rejected or inconclusive, the owner submits new evidence.
   The verdict resets to PENDING and the attempt counter increments, so the
   full history stays visible.
4. Retire: the owner can close a milestone that no longer applies.

The dashboard shows program statistics (accepted, rejected, inconclusive,
pending) and lets anyone search and filter milestones by verdict.

## Why this needs GenLayer

The hard part is not storing a status field. It is deciding, in a way no
single party controls, whether messy real-world evidence (a release page, a
dashboard, a guide) satisfies criteria written in plain language. That is
exactly the Intelligent Contract pattern: web access plus LLM judgment plus
the Equivalence Principle. The contract returns only a small verdict label
from its non-deterministic block, and the validator function re-runs the
fetch-and-judge task and agrees only on the same label, which is what makes
consensus reliable.

## Repository layout

- `contract/milestone_verifier.py`: the Intelligent Contract, single file,
  pinned py-genlayer runner.
- `frontend/`: static web app, no build step. `app-core.js` holds the pure
  workflow logic, `app.js` the DOM layer, `config.js` the live contract
  address.
- `tests/`: contract unit tests (Python, with a GenLayer SDK stub) and
  workflow logic tests (Node).
- `docs/ARCHITECTURE.md`: design decisions and trust model.
- `docs/DEPLOY.md`: deploy in GenLayer Studio and switch the app to live mode.
- `SUBMISSION.md`: ready-to-paste Portal submission text.

## Run it

Frontend, demo mode (full workflow, verdicts simulated locally and labelled):

```bash
cd frontend && python3 -m http.server 8000
# open http://localhost:8000
```

Tests:

```bash
python3 -m unittest discover -s tests -v
node --test tests/app-core.test.mjs
```

## Status

Deployed on GenLayer Studionet (chain 61999) at
`0x3d70df8D7343Baa6A1A151EFaaBd6365dff5f67d`, wired in `frontend/config.js`.
Deployment record and smoke test are in `docs/DEPLOYED.md`. Demo mode also
works end to end locally. Steps and honest limits are in `docs/DEPLOY.md`.
