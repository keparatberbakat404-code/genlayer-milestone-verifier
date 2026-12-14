# Portal submission: Projects

Category: Projects (20 to 4,000 pts). Fill the two links after publishing,
everything else is ready to paste.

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
works in demo mode today, with live mode one Studio deployment away.

Why GenLayer: deciding whether messy real-world evidence satisfies criteria
written in plain language is exactly what Intelligent Contracts are for. The
contract treats the evidence page as untrusted data, ignores instructions
embedded in it, returns only a small verdict label from its
non-deterministic block, and validators re-run the fetch-and-judge task and
agree only on the same label, so consensus never depends on matching
free-text explanations.

Links:
- Repository: <paste public repo URL>
- Live app: <paste deployed frontend URL, or repo frontend folder>
- Contract: contract/milestone_verifier.py in the repository, deployable in
  GenLayer Studio with no constructor arguments.

What is included: Intelligent Contract with pinned runner, static frontend
with no build step, 11 contract unit tests and 7 workflow logic tests, all
passing, plus architecture and deployment docs with the trust model and
limits stated plainly.
