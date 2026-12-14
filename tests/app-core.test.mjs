import assert from "node:assert/strict";
import test from "node:test";
import {
  seedState, createMilestone, submitEvidence, applyVerdict,
  retireMilestone, computeStats, filterMilestones, validateUrl,
} from "../frontend/app-core.js";

const OWNER = "builder-1";

test("seed state has a realistic mixed program", () => {
  const stats = computeStats(seedState(OWNER));
  assert.deepEqual(stats, { milestones: 3, accepted: 1, rejected: 0, inconclusive: 1, pending: 1 });
});

test("central workflow: create, reject, resubmit, accept", () => {
  const state = { nextId: 1, milestones: [] };
  const m = createMilestone(state, {
    title: "Ship v1", criteria: "Release is public and CI is green.",
    evidenceUrl: "https://example.com/v1",
  }, OWNER);
  applyVerdict(state, m.id, "REJECTED");
  submitEvidence(state, m.id, "https://example.com/v1-fixed", "CI fixed", OWNER);
  assert.equal(m.verdict, "PENDING");
  assert.equal(m.attempts, 2);
  applyVerdict(state, m.id, "ACCEPTED");
  assert.equal(computeStats(state).accepted, 1);
});

test("only owner can submit evidence or retire", () => {
  const state = seedState(OWNER);
  assert.throws(() => submitEvidence(state, 2, "https://example.com/x", "", "someone-else"));
  assert.throws(() => retireMilestone(state, 2, "someone-else"));
});

test("retired milestone cannot be verified or resubmitted", () => {
  const state = seedState(OWNER);
  retireMilestone(state, 2, OWNER);
  assert.throws(() => applyVerdict(state, 2, "ACCEPTED"));
  assert.throws(() => submitEvidence(state, 2, "https://example.com/x", "", OWNER));
});

test("url guards mirror the contract", () => {
  for (const bad of ["http://example.com", "https://localhost/x", "https://127.0.0.1/x",
    "https://192.168.0.1/x", "https://10.1.2.3/x", "not a url"]) {
    assert.ok(validateUrl(bad), bad);
  }
  assert.equal(validateUrl("https://example.com/ok"), null);
});

test("filter by verdict and search text", () => {
  const state = seedState(OWNER);
  assert.equal(filterMilestones(state, { verdict: "ACCEPTED" }).length, 1);
  assert.equal(filterMilestones(state, { query: "integration" }).length, 1);
  assert.equal(filterMilestones(state, { query: "nope" }).length, 0);
});

test("off-list verdict is rejected", () => {
  const state = seedState(OWNER);
  assert.throws(() => applyVerdict(state, 2, "MAYBE"));
});
