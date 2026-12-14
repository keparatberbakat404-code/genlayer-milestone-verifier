// Pure workflow logic for MilestoneProof. No DOM, no network: unit-tested
// in Node (tests/app-core.test.mjs) and reused by the browser UI.
// The on-chain contract (contract/milestone_verifier.py) is the source of
// truth in live mode; this module mirrors its rules for demo mode and for
// client-side validation before a transaction is sent.

export const VERDICTS = ["ACCEPTED", "REJECTED", "INCONCLUSIVE"];
export const LIMITS = { title: 160, criteria: 2000, url: 512, note: 500 };

export function validateUrl(url) {
  const text = String(url || "").trim();
  if (!text.startsWith("https://")) return "Evidence URL must start with https://";
  if (text.length > LIMITS.url) return "Evidence URL is too long";
  let host;
  try {
    host = new URL(text).hostname.toLowerCase();
  } catch {
    return "Evidence URL is not a valid URL";
  }
  if (!host.includes(".")) return "Evidence URL host looks invalid";
  if (host === "localhost" || host.endsWith(".local")) return "Evidence URL must be a public host";
  const parts = host.split(".");
  if (parts.length === 4 && parts.every((p) => /^\d+$/.test(p))) {
    const [a, b] = parts.map(Number);
    if (a === 0 || a === 10 || a === 127 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) {
      return "Evidence URL must not be a private address";
    }
  }
  return null;
}

export function validateMilestoneInput({ title, criteria, evidenceUrl }) {
  if (!String(title || "").trim()) return "Title must not be empty";
  if (String(title).trim().length > LIMITS.title) return "Title is too long";
  if (!String(criteria || "").trim()) return "Criteria must not be empty";
  if (String(criteria).trim().length > LIMITS.criteria) return "Criteria is too long";
  return validateUrl(evidenceUrl);
}

export function createMilestone(state, input, owner) {
  const error = validateMilestoneInput(input);
  if (error) throw new Error(error);
  const milestone = {
    id: state.nextId,
    owner,
    title: input.title.trim(),
    criteria: input.criteria.trim(),
    evidenceUrl: input.evidenceUrl.trim(),
    evidenceNote: "",
    status: "OPEN",
    verdict: "PENDING",
    attempts: 1,
    verifications: 0,
  };
  state.nextId += 1;
  state.milestones.push(milestone);
  return milestone;
}

export function submitEvidence(state, id, evidenceUrl, note, caller) {
  const m = findMilestone(state, id);
  if (m.owner !== caller) throw new Error("Only the milestone owner can submit evidence");
  if (m.status === "RETIRED") throw new Error("Milestone is retired");
  const error = validateUrl(evidenceUrl);
  if (error) throw new Error(error);
  m.evidenceUrl = evidenceUrl.trim();
  m.evidenceNote = String(note || "").trim().slice(0, LIMITS.note);
  m.status = "OPEN";
  m.verdict = "PENDING";
  m.attempts += 1;
  return m;
}

export function applyVerdict(state, id, verdict) {
  if (!VERDICTS.includes(verdict)) throw new Error("Off-list verdict");
  const m = findMilestone(state, id);
  if (m.status === "RETIRED") throw new Error("Milestone is retired");
  m.verdict = verdict;
  m.status = "VERIFIED";
  m.verifications += 1;
  return m;
}

export function retireMilestone(state, id, caller) {
  const m = findMilestone(state, id);
  if (m.owner !== caller) throw new Error("Only the milestone owner can retire it");
  m.status = "RETIRED";
  return m;
}

export function findMilestone(state, id) {
  const m = state.milestones.find((x) => x.id === id);
  if (!m) throw new Error("Milestone not found");
  return m;
}

export function computeStats(state) {
  const stats = { milestones: state.milestones.length, accepted: 0, rejected: 0, inconclusive: 0, pending: 0 };
  for (const m of state.milestones) {
    if (m.verdict === "ACCEPTED") stats.accepted += 1;
    else if (m.verdict === "REJECTED") stats.rejected += 1;
    else if (m.verdict === "INCONCLUSIVE") stats.inconclusive += 1;
    else stats.pending += 1;
  }
  return stats;
}

export function filterMilestones(state, { query = "", verdict = "ALL" } = {}) {
  const q = query.trim().toLowerCase();
  return state.milestones.filter((m) => {
    if (verdict !== "ALL" && m.verdict !== verdict) return false;
    if (!q) return true;
    return (m.title + " " + m.criteria).toLowerCase().includes(q);
  });
}

export function seedState(owner) {
  const state = { nextId: 1, milestones: [] };
  const a = createMilestone(state, {
    title: "Ship the public beta",
    criteria: "A public beta URL is live, the changelog lists the release, and the test suite passes in CI.",
    evidenceUrl: "https://example.com/beta-release",
  }, owner);
  applyVerdict(state, a.id, "ACCEPTED");
  createMilestone(state, {
    title: "Publish the integration guide",
    criteria: "A guide covering install, first contract call, and error handling is published and linked from the docs home.",
    evidenceUrl: "https://example.com/integration-guide",
  }, owner);
  const c = createMilestone(state, {
    title: "Reach 100 active builders",
    criteria: "A public dashboard shows at least 100 distinct builder wallets active in the last 30 days.",
    evidenceUrl: "https://example.com/builder-dashboard",
  }, owner);
  applyVerdict(state, c.id, "INCONCLUSIVE");
  return state;
}
