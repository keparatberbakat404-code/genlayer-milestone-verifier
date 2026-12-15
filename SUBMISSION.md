# Portal submission: Projects

Category: Projects (20 to 4,000 pts). Ready to paste.

Title: MilestoneProof: evidence-based milestone verification on GenLayer

Description:
MilestoneProof runs the full milestone workflow for grant programs, bounty
boards, and builder cohorts on GenLayer. A builder registers a milestone
with acceptance criteria that are fixed and hashed at creation, plus a public
evidence URL. Anyone can then trigger verification: validators independently
fetch the evidence, judge it against the criteria with an LLM, and reach
consensus on a single verdict, ACCEPTED, REJECTED, or INCONCLUSIVE. If the
evidence falls short, the owner re-submits and the attempt history stays
public. The web app provides the program dashboard with verdict statistics,
search, and filtering, and the whole create, submit, verify, re-submit loop
works in demo mode today, and the contract is deployed live on GenLayer
Studionet at 0x3d70df8D7343Baa6A1A151EFaaBd6365dff5f67d.

Why GenLayer: deciding whether messy real-world evidence satisfies criteria
written in plain language is exactly what Intelligent Contracts are for. The
contract treats the evidence page as untrusted data, ignores instructions
embedded in it, returns only a small verdict label from its
non-deterministic block, and validators re-run the fetch-and-judge task and
agree only on the same label, so consensus never depends on matching
free-text explanations.

Links:
- Repository: https://github.com/keparatberbakat404-code/genlayer-milestone-verifier
- Live app: https://rawcdn.githack.com/keparatberbakat404-code/genlayer-milestone-verifier/gh-pages/index.html
- Contract: 0x3d70df8D7343Baa6A1A151EFaaBd6365dff5f67d on GenLayer Studionet
  (chain 61999), source at contract/milestone_verifier.py, record in
  docs/DEPLOYED.md.

What is included: Intelligent Contract with pinned runner, static frontend
with no build step, 11 contract unit tests and 7 workflow logic tests, all
passing, plus architecture and deployment docs with the trust model and
limits stated plainly.
