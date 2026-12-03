// Subsystem bands over a flow's component heads (0.28.1, frame 12c), pure. `subOf(service)` -> the subsystem key of a component ('' = none).
// groupColumns puts the components of one subsystem next to each other; subBands says which run of heads each band covers. No DOM.

const isSvc = (c) => c.kind === 'service' && c.service;
const isRes = (c) => c.kind === 'resource';
const isCh = (c) => c.kind === 'channel' || (c.kind === 'source' && !!c.transport); // a queue-started flow's first column (#102) counts as its channel (#140)

/** The key of the "Shared" band (0.30.1, #67): data stores that no component of a subsystem owns. */
export const SHARED = '~shared';
/** The key of the band cell that labels a flow's entry channel (#140) when no subsystem band covers it. */
export const ENTRY = '~entry';
/** #143: whose subsystem a store or channel is banded with: its owner, or, when the owner has no lifeline in the flow, the component it was placed next to (`bandOwner`, set by groupLane). */
const bandOwner = (c) => c.bandOwner ?? c.owner;
/** The band a lifeline belongs to: a component's subsystem; a data store has its owner's subsystem, else Shared (no owner, or an owner in no subsystem). '' = none. */
export const memberOf = (c, subOf) => (isSvc(c) ? subOf(c.service) : isRes(c) ? c.bandOwner ? subOf(c.bandOwner) || '' : (c.owner && subOf(c.owner)) || SHARED : isCh(c) ? (bandOwner(c) && subOf(bandOwner(c))) || '' : ''); // a channel (0.50.0, #104) has its declaring component's band, or none

/**
 * groupColumns(columns, subOf) -> the columns with the components of one subsystem together.
 * The first column (the caller or the client app) stays first. The components with a subsystem fill the places that components with a subsystem
 * had, grouped by the order each subsystem first appears, in their old order inside a group. A component with no subsystem, a topic, a queue and
 * an unresolved target keep their place. A data store (0.30.1) goes right after the last lifeline of its owner's subsystem (an owner subsystem with
 * no component in the flow: after the last component); stores with no owner subsystem go together after that, the "Shared" band. Never changes the array it is given.
 */
export function groupColumns(columns, subOf, subOf2 = () => '', ranked = []) {
  const slots = [];
  columns.forEach((c, i) => { if (i > 0 && isSvc(c) && subOf(c.service)) slots.push(i); });
  // the group key of a component is its subsystem, then (0.50.0) its sub-subsystem: the second level keeps each one's columns together inside the subsystem
  const keyOf = (c) => `${subOf(c.service)}\n${subOf2(c.service) ?? ''}`, order = [];
  // 0.60.1 (#127): the caller (column 0) is pinned but its subsystem still ranks first, so its other components follow it under one band
  const c0 = columns[0]; if (c0 && isSvc(c0) && subOf(c0.service)) { order.push(subOf(c0.service)); order.push(keyOf(c0)); }
  // a flow that starts at a queue/topic: its owner's subsystem ranks first too, so the entry queue is followed by its owner's band
  if (c0 && isCh(c0) && c0.owner && subOf(c0.owner)) for (const k of [subOf(c0.owner), `${subOf(c0.owner)}\n${subOf2(c0.owner) ?? ''}`]) if (!order.includes(k)) order.push(k);
  for (const k of ranked) if (!order.includes(k)) order.push(k); // #138: the environment's own order (flow-group.js `rankedKeys`): a subsystem, its own components, then its second level in order; what it does not name follows by first appearance
  for (const i of slots) { const k = subOf(columns[i].service), l = keyOf(columns[i]); if (!order.includes(k)) order.push(k); if (!order.includes(l)) order.push(l); }
  const rank = (c) => order.indexOf(subOf(c.service)) * 1e4 + order.indexOf(keyOf(c)) / 1e3;
  const moved = slots.map((i) => columns[i]).sort((a, b) => rank(a) - rank(b)); // Array.sort is stable
  const out = [...columns];
  slots.forEach((i, k) => { out[i] = moved[k]; });
  return placeChannels(placeStores(out, subOf, columns), subOf, columns); // column 0 (a flow's entry channel) stays first: when its owner's subsystem is the receiver's, the two share one band; else the band row labels it Entry (flow-draw-layout.js)
}

/** #139: the nearest component before `c` in the order the trace gave (the core puts a store or channel whose owner is not in the flow right after its first accessor / sender). */
const accessorOf = (c, orig) => { const a = c.bandOwner && orig.find((x) => isSvc(x) && x.service === c.bandOwner); if (a) return a; for (let i = orig.indexOf(c) - 1; i >= 0; i--) if (isSvc(orig[i])) return orig[i]; return null; };
const onDiagram = (cols, owner) => !!owner && cols.some((x) => isSvc(x) && x.service === owner);
/** Put `c` right after `anchor` (and after what already follows it that was placed there); `end` when the anchor is gone. */
function after(out, anchor, c, placed) {
  let i = anchor ? out.indexOf(anchor) : -1; if (i < 0) { out.push(c); return; }
  while (placed.has(out[i + 1])) i++;
  out.splice(i + 1, 0, c);
}

/** A channel (topic, queue, exchange) whose owner has a subsystem goes right after its owner's column, after the earlier channels of that owner (0.50.0, #104); an owner not in the flow: after the last lifeline of its subsystem. An unowned channel keeps its place. */
function placeChannels(cols, subOf, orig = cols) {
  const mine = cols.filter((c, i) => i > 0 && isCh(c) && c.owner && subOf(c.owner) && onDiagram(cols, c.owner));
  const far = cols.filter((c, i) => i > 0 && isCh(c) && c.owner && subOf(c.owner) && !onDiagram(cols, c.owner)); // #139: an owner not in the flow: next to its first sender
  if (far.length) { cols = cols.filter((c) => !far.includes(c)); const ph = new Set(); for (const c of far) { after(cols, accessorOf(c, orig), c, ph); ph.add(c); } }
  if (!mine.length) return cols;
  const out = cols.filter((c) => !mine.includes(c)), placed = new Set();
  for (const c of mine) {
    let i = out.findLastIndex((x) => (isSvc(x) && x.service === c.owner) || (placed.has(x) && x.owner === c.owner));
    if (i < 0) i = out.findLastIndex((x) => (isSvc(x) && subOf(x.service) === subOf(c.owner)) || (placed.has(x) && memberOf(x, subOf) === subOf(c.owner)));
    if (i < 0) { out.push(c); placed.add(c); continue; }
    out.splice(i + 1, 0, c); placed.add(c);
  }
  return out;
}

function placeStores(cols, subOf, orig = cols) {
  const stores = cols.filter((c, i) => i > 0 && isRes(c));
  if (!stores.length) return cols;
  const out = cols.filter((c, i) => i === 0 || !isRes(c)), placed = new Set();
  const lastOf = (k) => out.findLastIndex((c) => (isSvc(c) && subOf(c.service) === k) || (placed.has(c) && memberOf(c, subOf) === k));
  const tail = [], at = () => Math.max(0, out.findLastIndex((c) => isSvc(c) || placed.has(c))) + 1;
  for (const c of stores) {
    if (c.owner && !onDiagram(out, c.owner)) { after(out, accessorOf(c, orig), c, placed); placed.add(c); continue; } // #139: the owner has no lifeline here: right after the first component that calls the store
    if (c.owner && subOf(c.owner) && !c.bandOwner) { const o = out.find((x) => isSvc(x) && x.service === c.owner); if (o) { after(out, o, c, placed); placed.add(c); continue; } } // #152: an owner on the diagram: right after it (and its earlier stores), inside its own second-level band
    const k = memberOf(c, subOf), i = k === SHARED ? -1 : lastOf(k);
    if (i >= 0) { out.splice(i + 1, 0, c); placed.add(c); } else tail.push(c);
  }
  const order = [];
  for (const c of tail) { const k = memberOf(c, subOf); if (!order.includes(k)) order.push(k); }
  order.sort((a, b) => (a === SHARED) - (b === SHARED)); // owner subsystems with no component here first, Shared last
  out.splice(at(), 0, ...order.flatMap((k) => tail.filter((c) => memberOf(c, subOf) === k)));
  return out;
}

/** #142: the column indexes where a subsystem band ends and the next begins (index i: columns i-1 and i are in different bands), so Squeeze never folds across it (foldGroups, displayCols, subBands take it as `brk`). */
export const bandBreaks = (columns, subOf, subOf2 = null) => {
  const out = new Set(), key = (c) => `${memberOf(c, subOf)}\n${subOf2 ? (isSvc(c) ? subOf2(c.service) : isCh(c) && bandOwner(c) ? subOf2(bandOwner(c)) : isRes(c) && bandOwner(c) ? subOf2(bandOwner(c)) : '') ?? '' : ''}`;
  for (let i = 1; i < columns.length; i++) if (key(columns[i]) !== key(columns[i - 1])) out.add(i);
  return out;
};

/**
 * subBands(columns, folded, subOf) -> [{ key, from, to }]: the runs of neighbouring heads of one subsystem (column indexes, first to last).
 * `folded`: Set of Squeezed column indexes. A fold whose columns are all components of one subsystem is part of that subsystem's run;
 * a mixed fold has no band (and ends the run). A topic, a queue or a store between two components ends the run too.
 */
export function subBands(columns, folded, subOf, keyOf = (c) => memberOf(c, subOf), brk = null) {
  const out = [];
  let i = 0;
  while (i < columns.length) {
    let j = i, key = null;
    if (folded.has(i)) {
      while (j + 1 < columns.length && folded.has(j + 1) && !brk?.has(j + 1)) j++;
      const ks = new Set(columns.slice(i, j + 1).map(keyOf));
      key = ks.size === 1 ? [...ks][0] : null;
    } else key = keyOf(columns[i]) || null;
    const last = out[out.length - 1];
    if (key) { if (last && last.to === i - 1 && last.key === key) last.to = j; else out.push({ key, from: i, to: j }); }
    i = j + 1;
  }
  return out;
}

/** The sub-subsystem band row (0.50.0): runs of neighbouring component heads of one second groupPath level, keyed `platform/gcp`. A component with no second level, a store and an unowned channel have none and end the run; an owned channel has its owner's. */
export const subSubBands = (columns, folded, sub2Of, brk = null) => subBands(columns, folded, null, (c) => (isSvc(c) ? sub2Of(c.service) : isCh(c) && bandOwner(c) ? sub2Of(bandOwner(c)) : isRes(c) && bandOwner(c) ? sub2Of(bandOwner(c)) : ''), brk);

/** The width a subsystem band needs to show its whole label (0.60.1, #127): the icon or left pad, 6.8 px a character, the New spark, and the Edit "+". */
export const bandLabelPx = (label, { icon = false, isNew = false, sub2 = false, add = false } = {}) => Math.ceil(label.length * 6.8) + (icon && !sub2 ? 28 : 10) + (isNew ? 22 : 8) + (add ? 22 : 0);
/**
 * loneBandSpans(runs, labelPx, head) -> [{ a, b, need }]: a band over one lane is only as wide as its head; when its label needs more, the gaps to the
 * neighbouring lifelines widen (centre to centre: half the band, half a head, a gap) so the label is never cut. `runs`: subBands output; `labelPx(run)`; `head`: a head's width.
 */
export function loneBandSpans(runs, n, labelPx, head) {
  const out = [];
  for (const r of runs) {
    if (r.from !== r.to) continue;
    const w = labelPx(r); if (w <= head) continue;
    const need = Math.ceil(w / 2 + head / 2 + 8);
    if (r.from > 0) out.push({ a: r.from - 1, b: r.from, need });
    if (r.from < n - 1) out.push({ a: r.from, b: r.from + 1, need });
  }
  return out;
}
