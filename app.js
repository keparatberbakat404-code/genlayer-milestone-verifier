import {
  seedState, createMilestone, submitEvidence, applyVerdict,
  retireMilestone, computeStats, filterMilestones,
} from "./app-core.js";
import { CONTRACT_ADDRESS, CHAIN_NAME } from "./config.js";

const OWNER = "demo-builder";
const KEY = "milestoneproof-state-v1";
let state;
try {
  state = JSON.parse(localStorage.getItem(KEY)) || seedState(OWNER);
} catch {
  state = seedState(OWNER);
}

const $ = (id) => document.getElementById(id);
const save = () => localStorage.setItem(KEY, JSON.stringify(state));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));

if (CONTRACT_ADDRESS) {
  $("mode-badge").textContent = `Live: ${CHAIN_NAME} ${CONTRACT_ADDRESS.slice(0, 10)}...`;
}

function render() {
  const stats = computeStats(state);
  $("stats").innerHTML = [
    ["Milestones", stats.milestones], ["Accepted", stats.accepted],
    ["Rejected", stats.rejected], ["Inconclusive", stats.inconclusive],
    ["Pending", stats.pending],
  ].map(([label, value]) => `<div class="stat"><b>${value}</b>${label}</div>`).join("");

  const items = filterMilestones(state, {
    query: $("search").value, verdict: $("verdict-filter").value,
  });
  $("milestone-list").innerHTML = items.length ? items.map((m) => `
    <article class="milestone">
      <h3>#${m.id} ${esc(m.title)}</h3>
      <p>${esc(m.criteria)}</p>
      <p class="meta">Evidence: <a href="${esc(m.evidenceUrl)}" target="_blank" rel="noopener">${esc(m.evidenceUrl)}</a>
      ${m.evidenceNote ? `<br>Note: ${esc(m.evidenceNote)}` : ""}
      <br>Status ${esc(m.status)} · attempts ${m.attempts} · verifications ${m.verifications}
      · verdict <span class="verdict ${esc(m.verdict)}">${esc(m.verdict)}</span></p>
      <div class="actions">
        <button data-action="verify" data-id="${m.id}" ${m.status === "RETIRED" ? "disabled" : ""}>Verify evidence</button>
        <input id="evidence-${m.id}" type="url" placeholder="New evidence URL (https)">
        <button class="secondary" data-action="submit" data-id="${m.id}">Submit evidence</button>
        <button class="secondary" data-action="retire" data-id="${m.id}">Retire</button>
      </div>
    </article>`).join("")
    : "<p>No milestones match.</p>";
  save();
}

$("create-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target));
  try {
    createMilestone(state, data, OWNER);
    event.target.reset();
    $("create-error").textContent = "";
    render();
  } catch (err) {
    $("create-error").textContent = err.message;
  }
});

$("search").addEventListener("input", render);
$("verdict-filter").addEventListener("change", render);

$("milestone-list").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  try {
    if (button.dataset.action === "verify") {
      if (CONTRACT_ADDRESS) {
        alert("Live mode: call verify(" + id + ") on the deployed contract in GenLayer Studio. The verdict is decided by validator consensus, not in this page.");
        return;
      }
      // Demo verdict simulation, clearly local: a real verdict comes from
      // validators fetching the evidence and judging it against criteria.
      const verdict = ["ACCEPTED", "INCONCLUSIVE", "REJECTED"][id % 3];
      applyVerdict(state, id, verdict);
    } else if (button.dataset.action === "submit") {
      submitEvidence(state, id, $("evidence-" + id).value, "", OWNER);
    } else if (button.dataset.action === "retire") {
      retireMilestone(state, id, OWNER);
    }
    render();
  } catch (err) {
    alert(err.message);
  }
});

render();
