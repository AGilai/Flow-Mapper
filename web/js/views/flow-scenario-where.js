// Where an either/or decision lives (0.72.5), pure: in the tab's own flow, or only inside the flow of an async row (a consumer reached through a topic and a queue).
// The Scenario popover says so under the decision, and choosing an arm that changes only an async flow takes the viewer to that row. No DOM.

import { asyncTree } from './flow-async.js';

const groupOf = (e) => e.slice(0, /:(?:b\d+|both)$/.test(e) ? e.lastIndexOf(':') : e.indexOf(':'));

/**
 * homes(canon) -> Map group_id -> { key, service, ingress, handler }: the decisions that live inside an async row's flow, found on the canonical trace (every arm).
 * A decision lives in a row when every message on one of its arms sits in that row's flow (the delivery and what the consumer does); of several such rows the smallest wins (a nested flow
 * carries the arms of the flows above it, but not the other way round). A decision with a message in the tab's own flow is not in the map.
 */
export function homes(canon) {
  const tree = asyncTree(canon), rows = tree.rows.filter((r) => !r.seenIn && !r.noHandler && r.range), sets = rows.map((r) => new Set(r.msgs)), out = new Map(), by = new Map();
  for (const m of canon) for (const e of m.arms ?? []) { const g = groupOf(e); if (!by.has(g)) by.set(g, []); by.get(g).push(m); }
  for (const [g, ms] of by) {
    let best = -1;
    rows.forEach((r, i) => { if (ms.every((m) => sets[i].has(m)) && (best < 0 || sets[i].size < sets[best].size)) best = i; });
    if (best >= 0) { const r = rows[best]; out.set(g, { key: r.key, service: r.service, ingress: r.ingress, handler: r.handler }); }
  }
  return out;
}

/** The row of the tab's current view (`rows` of its asyncTree) that a decision's home stands for, or null. */
export const rowOfHome = (home, rows) => (home ? rows.find((r) => !r.seenIn && r.key === home.key) ?? null : null);

/** "in network-profile-lambda-cache · async flow 1": the flows name (else its service) and the row's number in the Async flows list. */
export const whereText = (home, row, name) => `in ${name || home.service} · async flow ${row?.label ?? ''}`.trim();
