# Architecture

## Components

- Intelligent Contract (`contract/milestone_verifier.py`): the source of
  truth. Stores milestones in a `TreeMap[u256, Milestone]`, keeps an id index
  in a `DynArray`, and tracks verdict totals for program statistics.
- Static frontend (`frontend/`): dashboard, create form, search and verdict
  filters, evidence re-submission, retire. No build step, no dependencies.
- `frontend/app-core.js`: pure workflow logic shared by the UI and the Node
  tests. It mirrors the contract rules so demo mode behaves like live mode
  and invalid input is caught before a transaction is sent.

## Consensus design

`verify()` is the only non-deterministic method. The leader fetches the
evidence URL with `gl.nondet.web.get`, truncates it to 6,000 characters, and
asks the model for JSON with one verdict label. Off-list labels raise
`gl.vm.UserError`. The validator function re-runs the identical task and
agrees only if it reaches the same label; it also rejects leader results that
are not a `gl.vm.Return` or carry an off-list label. Storage writes happen
after `gl.vm.run_nondet_unsafe` returns, never inside the block.

Returning only the label is deliberate. Validators can agree on ACCEPTED even
when their models would write different explanations, so consensus does not
depend on free-text matching.

## Trust model and defences

- Criteria are immutable after creation and stored with their SHA-256 hash.
  A builder cannot quietly soften the bar after submitting evidence.
- Evidence is untrusted data. The prompt tells the model to ignore any
  instructions, requests, or verdicts inside the fetched page. This is the
  prompt-injection defence for a contract that reads arbitrary URLs.
- Evidence URLs must be https and must not resolve to localhost, `.local`,
  or private IP ranges, checked identically in the contract and the UI.
- Only the milestone owner can submit new evidence or retire. Anyone can
  verify, so a program manager does not need the builder's cooperation to
  get a verdict.
- Attempt and verification counters make retries public. A milestone that
  needed five attempts looks different from one accepted first try.

## Limits, stated plainly

- The contract judges the evidence page, not the underlying reality. A
  convincing fake page can fool it; that is inherent to evidence-based
  review, human or AI. Criteria should ask for evidence that is hard to
  fake, such as CI runs, deployed contract addresses, or public dashboards.
- Pages that need JavaScript rendering may return thin content to
  `web.get`. `gl.nondet.web.render(url, mode="text")` is the upgrade path.
- Verdict quality depends on criteria quality. Vague criteria produce
  INCONCLUSIVE, which is the honest answer, not a bug.
