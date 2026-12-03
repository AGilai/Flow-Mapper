// Geometry of a lane drawing: column x per lifeline, y per row, head sizes, alt strips. No DOM here.
// Every other flow-draw-*.js module draws from the object layoutLane returns.

import { altFrames, stripsByRow, STRIP } from './sequence-alt.js';
import { arrowEnds, columnGaps, centres, labelWidth, wrapId, clampLines } from './flow-cols.js';
import { markChips, chipsStack } from './flow-marks-draw.js';
import { markerRuns, failNeed } from './flow-markers-draw.js';
import { sharedVar } from '../design/component-colors.js';
import { bandsOf } from './flow-stores-pure.js';
import { subBands, subSubBands, bandBreaks, SHARED, ENTRY, bandLabelPx, loneBandSpans } from './flow-bands.js';
import { BAND_H } from './flow-draw-bands.js';
import { headIconOf } from './flow-draw-icons.js';
import { isLarge, nameChLarge, largeExtra, autoCol } from './flow-head-large.js';
import { FOLD_W, COL_NARROW, displayCols, foldGroups, planSqueeze } from './flow-squeeze.js';
import { BLOCKED_H, BLOCKED_LINE, isBlockedEvent, blockedNeed, frontierNeed } from './flow-draw-incomplete.js';

export const COL = 138, COL_MIN = 132, PAD = 16, GUTTER = 8, BAR = 12, NEST = 8, CH_HEAD = 116; // CH_HEAD: a topic or queue head is narrower than a service head
const ROWH = { call: 46, return: 36, pill: 32, mw: 34, store: 46, hop: 48, unresolved: 42, frontier: 32, amqpnote: 26, note: 34, decision: 40, icall: 30 };
const rowH = (e) => (isBlockedEvent(e) ? BLOCKED_H : e.type === 'decision' && e.kind === 'caption' ? 28 : e.type === 'hop' && e.marker ? 56 : e.type === 'call' && (e.rpc?.chip || e.msg?.reference) ? 58 : e.type === 'unresolved' && e.chip ? 56 : ROWH[e.type]); // an RPC's "amqp rpc" chip sits under its arrow
const LINE = { call: 30, return: 22, pill: 16, mw: 17, store: 23, hop: 30, unresolved: 28, frontier: 16, amqpnote: 14, note: 20, decision: 22, icall: 18 };
const T_VAR = { http: '--t-http', rpc: '--t-rpc', grpc: '--t-http', eventbridge: '--t-eb', sns: '--t-sns', sqs: '--t-sqs', amqp: '--t-amqp', cron: '--t-cron', socket: '--t-socket', undecided: '--ink-2', res: '--t-res' };
export const colorOf = (t) => `var(${T_VAR[t] ?? '--ink-2'})`;
export const INT_H = 15; // 0.38.0: the room under a head for its "⊕ internal" control (flow-draw-heads.js)
export const SUB_CH = 19, LINE_H = 14, TILE_PX = 6.6;
// Async jump tiles carry a ↓ glyph before the number ("jump to async flow N below"), so they never read as a step number.
export const tileW = (t) => Math.max(32, Math.ceil(String(t).length * TILE_PX) + 24);
export const markW = (m) => Math.ceil(m.label.length * (m.kind === 'key' ? 6.9 : 6.4)) + 30; // an exchange's binding key is mono
export const FUNNEL = 'M1.5 2h9L7 6.3V10l-2-1V6.3z';

/** layoutLane(lane, fit, sq) -> every measure the drawing needs; `fit`: the width the diagram has (0 = no limit); sq: { keep: [column index] } turns Squeeze on (flow-squeeze.js); det: step details on the arrows (flow-step-details.js): a step's row grows by what it shows above and below its line. */
/** The label of a subsystem band cell: Shared, Entry (a queue-started flow's first column with no band of its own), or "Entry · <owner's subsystem>" when its owner's band covers only that column (#140). */
const entryLabel = (r, columns, grp) => (r.key === SHARED ? 'Shared' : r.key === ENTRY ? 'Entry' : `${r.from === 0 && r.to === 0 && columns[0].kind === 'source' ? 'Entry · ' : ''}${grp.info(r.key)?.label ?? r.key}`);
export function layoutLane(lane, fit = 0, sq = null, marks = null, edit = false, det = null, th = true) {
  const { columns, events, bars } = lane;
  // Each gap between lifelines grows to fit the longest arrow label that crosses it: a label is never cut.
  const idx = new Map(columns.map((c, i) => [c, i]));
  const isCh = (c) => c.kind === 'channel', headW = (c, col) => (isCh(c) ? CH_HEAD : c.stack ? Math.round(col * 1.6) - 8 : col - 8); // a channel head is narrower, a folded store's head (its stack) wider
  // The room right of a queue for its number tiles (or "no reader"): the next lifeline in that direction must clear it.
  const endW = (e) => (e.end ? (e.end.none ? e.end.none.length * 8 + 36 : e.end.tiles.reduce((n, t) => n + tileW(t.text) + 4, 0)) + 14 : 0);
  // A publish is one arrow: the event type sits on its first part (service -> topic), the filter marker on the second (topic -> queue). Branch rows carry the marker only.
  const hopSpans = (e) => {
    const a = idx.get(e.from), b = idx.get(e.to), v = e.via ? idx.get(e.via) : null, lab = e.trunk ? labelWidth(e.sub ? `${e.label} ${e.sub}` : e.label) + 8 + BAR + 2 * NEST : 0, mk = e.marker ? markW(e.marker) + 16 : 0;
    return v == null ? [{ a, b, need: Math.max(lab, mk) }] : [{ a, b: v, need: lab }, { a: v, b, need: mk }];
  };
  const detailPx = (e) => { const p = det?.parts.get(e), t = det?.text.get(e); return p && (p.title || p.desc) ? 48 + Math.max(p.title ? t.title.length * 6.9 : 0, p.desc ? Math.min(t.desc.length, 34) * 6.3 : 0) : 0; }; // step details on the arrow widen the gap it crosses (a description up to 34 characters, the rest is cut)
  // #127: a band over one lane widens its gaps until its label shows whole (bands as they are drawn with nothing folded)
  const grpB = lane.group ?? null, bandSpans = grpB ? [
    ...loneBandSpans(subBands(columns, new Set(), grpB.subOf), columns.length, (r) => bandLabelPx(entryLabel(r, columns, grpB), { icon: !!grpB.info(r.key)?.icon, isNew: grpB.markOf(r.key) === 'new', add: edit }), COL_MIN - 8),
    ...(grpB.subOf2 ? loneBandSpans(subSubBands(columns, new Set(), grpB.subOf2), columns.length, (r) => bandLabelPx(grpB.subLabel(r.key), { sub2: true }), COL_MIN - 8) : [])] : [];
  const spans = [...bandSpans, ...events.flatMap((e) => {
    const ends = e.type === 'hop' ? [e.from, e.to] : arrowEnds(e);
    if (!ends) return [];
    const a = idx.get(ends[0]), b = idx.get(ends[1]), out = e.type === 'hop' ? hopSpans(e) : [{ a, b, need: Math.max(labelWidth(e.label) + failNeed(e.msg), detailPx(e)) + 8 + BAR + 2 * NEST }];
    if (e.end) { const n = b + (Math.sign(b - a) || 1); if (n >= 0 && n < columns.length) out.push({ a: b, b: n, need: endW(e) + 14 }); }
    return out;
  })];
  // `fit`: the room the diagram has. The plain gap shrinks (to COL_MIN) until everything shows without scrolling; topic and queue gaps stay.
  // Still too wide and Squeeze on: lifelines fold into fold columns (flow-squeeze.js); a fold is FOLD_W wide and an arrow into it stops at its left edge.
  const brk = grpB ? bandBreaks(columns, grpB.subOf, grpB.subOf2) : null; // #142: a fold never crosses a subsystem band
  const layout = (col, folded, fw = FOLD_W) => {
    const dc = displayCols(columns.length, folded, brk), di = new Map();
    dc.forEach((d, k) => d.cols.forEach((c) => di.set(c, k)));
    const hw = (d) => (d.fold ? fw : headW(columns[d.cols[0]], col)), room = (c) => (folded.has(c) ? fw / 2 : 0);
    const dsp = spans.map((p) => ({ a: di.get(p.a), b: di.get(p.b), need: p.need + room(p.a) + room(p.b) }));
    const dx = centres(PAD + GUTTER + (dc[0].fold ? fw : col) / 2, columnGaps(dc.length, dsp, (i) => Math.round((hw(dc[i]) + hw(dc[i + 1])) / 2 + 8)));
    const xs = columns.map((_, c) => dx[di.get(c)] - room(c)), last = dc[dc.length - 1];
    const reach = Math.max(dx[dx.length - 1] + (last.fold ? fw / 2 + 20 : isCh(columns[last.cols[0]]) ? 92 : 200), ...events.filter((e) => e.type === 'amqpnote').map((e) => xs[idx.get(e.col)] + 10 + e.text.length * 5.6 + 100), ...events.filter(isBlockedEvent).map((e) => xs[idx.get(e.bar.col)] + blockedNeed(e)), ...events.filter((e) => e.type === 'frontier').map((e) => xs[idx.get(e.bar.col)] + frontierNeed(e)));
    return { xs, col, width: Math.ceil(reach + PAD) };
  };
  const COL0 = autoCol(columns, { min: COL, storeOn: !!lane.storeOn }); // follow-up to #148: one auto width for the lane, the longest name on one line (squeeze and Fit still narrow it)
  const fitted = (folded, fw = FOLD_W, min = COL_MIN) => { let M = layout(COL0, folded, fw); for (let col = COL0 - 6; fit && M.width > fit && col >= min; col -= 6) M = layout(col, folded, fw); return M; };
  const plan = (keep) => planSqueeze({ n: columns.length, ends: keep, fit, widthOf: (f, o) => layout(o.narrow ? COL_NARROW : COL_MIN, f, o.foldW).width });
  let L = fitted(new Set()), folded = new Set(), fw = FOLD_W, sig = '';
  if (sq && fit && L.width > fit) { const P = plan(sq.keep); ({ folded, foldW: fw, key: sig } = P); if (folded.size) L = fitted(folded, fw, P.narrow ? COL_NARROW : COL_MIN); }
  const { xs, col: COLW, width } = L, HEAD_BOX = COLW - 8, nameCh = (c) => isLarge(c) ? nameChLarge(headW(c, COLW)) : Math.max(9, Math.floor((headW(c, COLW) - (c.kind === 'resource' || headIconOf(c) ? 34 : 14) - (lane.storeOn && c.kind === 'resource' && (c.storeKind === 'redis' || c.storeKind === 'mongodb') ? 24 : 0)) / 6.6)); // a store head, or one with a product icon, has it before the name; a Redis or Mongo head (#86) keeps a 24 px slot at its right edge for the list glyph
  const colX = new Map(columns.map((c, i) => [c, xs[i]]));
  // a queue head drops its transport prefix and the 'queue delivery' line (the title keeps both): two lines at most
  const subCh = COLW < COL_MIN ? Math.max(10, Math.floor((COLW - 22) / 5.8)) : SUB_CH; // narrowed heads (Squeeze, last stage) wrap the sub line shorter
  const heads = columns.map((c) => (c.sub === 'queue delivery' ? { name: clampLines(wrapId(c.label.replace(/^[^:]+:/, ''), nameCh(c)), nameCh(c)), sub: [] } : { big: isLarge(c), name: clampLines(wrapId(c.label, nameCh(c)), nameCh(c)), sub: isLarge(c) ? (isCh(c) || (c.kind === 'source' && c.transport) ? [c.sub ?? ''] : []) : isCh(c) ? [c.sub] : wrapId(c.sub ?? '', c.kind === 'resource' ? Math.max(10, Math.floor((headW(c, COLW) - 38) / 5.8)) : subCh) }));
  const boxH = 12 + Math.max(...heads.map((x, i) => x.name.length * LINE_H + x.sub.length * 13 + largeExtra(columns[i]))) + 6, // CR #148: a head with a large logo grows the box
     grp = lane.group ?? null, subRuns = grp ? subBands(columns, folded, grp.subOf, undefined, brk) : [], sub2Runs = grp?.subOf2 ? subSubBands(columns, folded, grp.subOf2, brk) : [], hasStore = lane.storeRow !== false && columns.some((c) => c.kind === 'resource'); // CR #153: View > Store instance row
  const bandH = BAND_H * ((subRuns.length ? 1 : 0) + (sub2Runs.length ? 1 : 0) + (hasStore ? 1 : 0)), HEAD = boxH + 16 + bandH + (lane.internal ? INT_H : 0); // bandH: the band rows over the heads (flow-draw-bands.js): subsystems on top, then the sub-subsystems, then data stores
  if (grp && columns[0]?.kind === 'source' && columns[0].transport && !folded.has(0) && !subRuns.some((r) => r.from === 0)) subRuns.unshift({ key: ENTRY, from: 0, to: 0 }); // #140: a flow that starts at a queue: its first column is labelled Entry, not left bare beside another domain's band
  const subRow = subRuns.map((r) => ({ ...r, sub: true, row: 0, label: entryLabel(r, columns, grp), icon: grp.info(r.key)?.icon ?? null, mark: grp.markOf(r.key) }));
  const sub2Row = sub2Runs.map((r) => ({ ...r, sub: true, sub2: true, row: 1, label: grp.subLabel(r.key), icon: null, mark: null }));
  const bands = [...subRow, ...sub2Row, ...bandsOf(columns, folded, lane.storeRow !== false).map((b) => ({ ...b, row: (subRuns.length ? 1 : 0) + (sub2Runs.length ? 1 : 0) }))];
  const frames = altFrames(lane.altMsgs), strips = stripsByRow(frames, lane.altRows);
  const nStrips = (r) => strips.get(r)?.length ?? 0;
  const top = [], ys = [];
  let y = PAD + 12; // a gap under the sticky heads: the first arrow label never touches them
  // an arrow too short for its chips beside the step tile ("in draft" + "transport not decided" at 760) stacks them, one per line: the row grows by a line each
  const runs = markerRuns(events), chipsOf = (e) => markChips(marks, e.msg, th, runs.byMsg.get(e.msg)?.first);
  const stacked = new Set(events.filter((e) => e.type === 'call' && e.msg && chipsStack(chipsOf(e), Math.abs(colX.get(e.to) - colX.get(e.from)) - 12)));
  // Edit: room under the last row of each bar for its "+ call" chip, so it never meets the next arrow or label
  const addRows = new Set(edit ? lane.bars.filter((b) => !b.msg.reference && b.msg.target?.fn).map((b) => b.end) : []);
  events.forEach((e, r) => { const dp = det?.parts.get(e), up = dp?.extraUp ?? 0; top[r] = y; ys[r] = y + nStrips(r) * STRIP + up + (e.type === 'decision' && e.kind === 'caption' ? 14 : isBlockedEvent(e) ? BLOCKED_LINE[e.type] : LINE[e.type]); y += nStrips(r) * STRIP + up + (dp?.extraDown ?? 0) + rowH(e) + (stacked.has(e) ? 19 * (chipsOf(e).length - 1) : 0) + (addRows.has(r) ? 20 : 0); });
  top[events.length] = y;
  const height = y + PAD;
  const barX = (bar, dir) => (folded.has(idx.get(bar.col)) ? colX.get(bar.col) + (dir < 0 ? 0 : fw) : colX.get(bar.col) + bar.level * NEST + dir * BAR / 2); // in a fold: its edge on that side
  const groups = foldGroups(columns.length, folded, brk).map((g) => ({ ...g, x: xs[g.from], w: fw, names: g.cols.map((c) => columns[c].service ?? columns[c].label), cc: sharedVar(g.cols.map((c) => columns[c])) }));
  const edge = (bar, col, dir) => (bar ? barX(bar, dir) : colX.get(col));
  const headBox = (c) => headW(c, COLW);
  return { th, runs, internal: lane.internal ?? null, storeOn: !!lane.storeOn, columns, events, bars, idx, stacked, folded, groups, plan, sig, foldW: fw, fit, isCh, headW, headBox, xs, COLW, width, height, colX, heads, boxH, HEAD, bandH, bands, frames, strips, top, ys, barX, edge };
}
