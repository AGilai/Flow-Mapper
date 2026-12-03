// One flow drawn in full: its lane (lifelines, bars, middleware, pill, calls with returns, unresolved column, stubs,
// alt frames, publish chains that stop at their queues) and under it its own async list. A tab uses it for its flow; an expanded card
// uses it for the flow its consumer starts (traced from the consumer's ingress with the delivered event), so a sub-flow
// is the same picture as an entry-point flow. Everything a tab owns (drill-down, message panel, tooltip, selection) is
// shared through `sh`.

import { h } from '../dom.js';
import { renderLane } from './flow-draw.js';
import { buildLane } from './flow-lane.js';
import { renderIndex } from './flow-index.js';
import { asyncTree, deliveryNumbers, knownOutside } from './flow-async.js';
import { barMenu, participantMenu } from './flow-menu.js';
import { createHeadCard } from './head-card.js';
import { subRequest } from './flow-sub.js';
import { pillAction } from './flow-scenario-pure.js';
import { firstStepCols } from './flow-squeeze.js';
import { laneMarks, stepMarksOnly } from './flow-marks.js';
import { marksNow } from '../design/marks-store.js';
import { createRefs } from './flow-refs-draw.js';
import { state } from '../state.js';
import { groupLane, laneRank } from './flow-group.js';
import { laneSlots } from '../design/lane-slots.js';
import { applyScale } from './flow-zoom.js';

/**
 * createFlowRender({ trace, tree, key, ancestors, sticky }, sh) -> { laneBox, idxBox, drawLane(), relane(), expandAll(budget), index() }
 * ancestors: flow ids (service|ingress|event) of the flows this one sits inside: a row that loops back to one is not expanded.
 * sh: { host, opts, tip, walk (the step walk, top lane only), squeeze() (Squeeze on for this tab), squeezeOpen() (a fold was clicked), zoom() (the scale), afterLane() (the top lane was drawn), details(built) (step details on the arrows, top lane only; 0.30.0), editStep(key, n), select(bar), lookInside(bar, trace), openMessage(m, g, trace), flash(el), traceFor(request) }
 */
export function createFlowRender({ trace, tree, key, ancestors = [], sticky = true, depth = 0, root = null }, sh) {
  const { host, opts } = sh, mwOpen = new Set(), fanOpen = new Set(); // fanOpen: topics whose queues are all drawn
  const marks = () => host.marks ?? marksNow(); // the marks of the flow's own environment (a tab of another env has its own, 0.36.0)
  const laneBox = h('div.flow-lane'), idxBox = h('div.flow-idx');
  let lane = null, index = null, own = 1; // #128: a card has its own scale (Fit and zoom act on the active card only); the top lane's is the tab's
  const scale = () => (depth ? own : sh.zoom?.() ?? 1);
  const top = () => (root ? root() : index); // 0.49.0 (#101): the list lives under the top lane only; a card's number tiles reveal rows there
  if (!depth) laneBox.addEventListener('click', (ev) => { const j = ev.target.closest?.('[data-jump]'); if (j && sh.walk) { ev.stopPropagation(); sh.walk.go(Number(j.dataset.jump)); } }, true); // 0.44.0 (#90): a repeat marker's `↩ seen at step N` jumps to step N
  const maxDepth = () => (opts.depth === 'all' ? Infinity : Number(opts.depth));
  const laneOpts = () => ({ mwOpen, stores: opts.stores, scope: 'full', maxDepth: maxDepth() });

  const headCard = createHeadCard(() => host.env);
  const handlers = {
    onBarTip: sh.tip ? (bar, el) => (bar ? sh.tip.show(bar, el) : sh.tip.hide()) : undefined,
    onMw: (bar, sel) => { const k = bar?.mw?.key; if (!k) return; if (!mwOpen.delete(k)) mwOpen.add(k); drawLane(); laneBox.querySelector(`${sel ?? '.mwlab'}[data-mwfold="${bar.id}"]`)?.focus(); },
    onBar: (bar, mode) => { if (mode === 'select') sh.select(bar); else { sh.select(bar); sh.lookInside(bar, trace); } },
    // #84: the folded "N internal calls" marker opens those calls (the same as "⊕ internal" under the head); where nothing is lazy (a card, Full, intra) it looks inside as before
    onPill: (bar) => { if (sh.onInternal && bar.service && pillAction(depth, !!sh.internal?.()) === 'open') sh.onInternal(bar.service); else { sh.select(bar); sh.lookInside(bar, trace); } },
    onBarMenu: (bar, x, y) => barMenu(bar, x, y, { trace, openEntry: host.openEntry, inside: () => { sh.select(bar); sh.lookInside(bar, trace); }, toIndex: index ? () => index.el.scrollIntoView({ behavior: 'smooth' }) : null }),
    onParticipant: (p, x, y, type) => { // a click: Edit with a draft opens the head's form, else the info pane (0.33.0); the menu is the ⋮ button and the right-click (#149: a click no longer falls through to it)
      if (type === 'click') { if (sh.editHead?.(p.service)) return; if (host.openPane) { host.openPane({ kind: 'component', name: p.service }); return; } }
      participantMenu(p, x, y, { trace, openEntry: host.openEntry, openPane: host.openPane });
    },
    onStore: sh.onStore && !depth ? (c, ev) => sh.onStore(c, ev) : undefined, // #86: a Redis or Mongo head opens the store panel (the top lane's only)
    onHeadTip: (c, el) => (!c ? headCard.hide() : c.kind === 'resource' ? headCard.showStore(c, el) : headCard.show(c.service, el)), // #149: the card with the About's first section; the <title> of a service head is gone
    onBand: host.openPane ? (key) => host.openPane({ kind: 'subsystem', key }) : undefined,
    onNum: (label) => { top()?.reveal(label); }, // a number tile at a queue: open that row of the list below (a card opens in place)
    onNumHover: (labels, on) => labels.forEach((l) => top()?.rowNode(l)?.classList.toggle('hl', on)),
    onFan: (topic) => { if (!fanOpen.delete(topic)) fanOpen.add(topic); drawLane(); },
    onMessage: (m, g, e, trunk) => { if (!depth && e) sh.walk?.hit(e); if (m.kind === 'frontier') host.setFrontier(); else if (trunk && e?.publish) sh.openPublish(e.publish, g, trace); else sh.openMessage(m, g, trace); },
  };

  function drawLane() {
    headCard.hide();
    const lo = laneOpts();
    const msgs = trace.messages.filter((m) => m.depth <= lo.maxDepth);
    const build = (drawnAt) => { const b = buildLane(msgs, { mwOpen, fanOpen, numbers: deliveryNumbers(tree), stores: lo.stores, scope: 'full', participants: trace.participants, trigger: depth ? null : sh.trigger?.() ?? null, icalls: depth ? false : sh.icalls?.() ?? false, decisions: depth ? [] : trace.decisions ?? [], dbOpen: depth ? null : sh.dbOpen?.() ?? null, repeats: trace.detail === 'simple', drawnAt });
      b.storeOn = !depth && !!sh.onStore; b.storeRow = opts.storeRow === true;
      b.internal = depth ? null : sh.internal?.() ?? null; // 0.38.0: the lazy "⊕ internal" control under each service head (null: everything is loaded)
      groupLane(b, host.subs, opts.bands, marks(), (cols) => laneSlots(cols, undefined, host.env), host.env, opts.order !== 'calls'); // 0.28.1: the components of one subsystem together and the bands over them; a colour per flow (before Squeeze, the walk and the drawing see the columns)
      return b; };
    let built = build(null);
    if (host.subs?.assigned && opts.order !== 'calls') built = build(laneRank(built)); // #141: a second pass with the drawn order, so a callee is not given a "called again" column for a crossing that the subsystem order removed
    const sq = sh.squeeze?.() ? { keep: (!depth && sh.walk?.endsOf(built)) || firstStepCols(built) } : null; // Squeeze: the current step's lifelines (a card: its first step's)
    lane = renderLane(built, { ...handlers, onChoose: depth ? null : sh.onChoose, srcUrl: (at) => trace.code?.[`step:${at}`]?.url ?? null, onInternal: depth ? null : sh.onInternal, onDb: depth ? null : sh.onDb, marks: laneMarks(marks()) ?? stepMarksOnly, edit: sh.addCall ? { onAddCall: sh.addCall, onAddInBand: sh.addInBand } : null, refs: createRefs(trace, { editing: !host.readOnly && state.mode === 'edit' && !!state.draft, onImport: sh.importRef }), sticky, squeeze: sq, onSqueeze: sh.squeezeOpen, details: depth ? null : sh.details?.(built) ?? null, onEditStep: sh.editStep, zoom: scale(), hints: opts.th ?? true, fit: Math.max(0, (sh.fit?.() ?? 0) - (depth ? 40 + depth * 28 : 0)) });
    if (!depth) sh.walk?.decorate(lane, built); // numbered steps are the top lane's only (0.20.0)
    laneBox.replaceChildren(lane.el);
    if (!depth) sh.afterLane?.(laneBox); // Fit measures the new lane (flow-tab-view.js); the comment brackets go back in front of it
  }
  /** The walk moved to a step with these columns: redraw only when that folds the lane differently. Focus stays on the same arrow. */
  function restep(cols) {
    if (!lane || !sh.squeeze?.() || lane.geometry.plan(cols).key === lane.geometry.sig) return;
    const at = laneBox.contains(document.activeElement) ? document.activeElement.closest('[data-e],[data-bar],[data-sqfold]') : null, sel = at && `[${at.hasAttribute('data-e') ? 'data-e' : at.hasAttribute('data-bar') ? 'data-bar' : 'data-sqfold'}="${at.getAttribute('data-e') ?? at.getAttribute('data-bar') ?? at.getAttribute('data-sqfold')}"]`;
    drawLane();
    if (sel) laneBox.querySelector(sel)?.focus({ preventScroll: true });
  }
  const makeFlow = async (row, childAncestors) => {
    const t = await sh.traceFor(subRequest(row, { ...opts, choose: sh.choices?.() ?? null }));
    return createFlowRender({ trace: t, tree: asyncTree(t.messages, row.label, knownOutside(tree.known, row.label)), key, ancestors: childAncestors, sticky: false, depth: depth + 1, root: top }, sh);
  };
  function drawIndex() {
    index = tree.groups.length ? renderIndex(tree, { trace, handlers, depth, key, ancestors, makeFlow, activate: (f) => sh.activate?.(f), closed: (f) => sh.closed?.(f),
      open: (row, full) => (full ? host.openFull(row, key) : host.openSub(row, key)),
      openAll: (rows) => host.openMany(rows, key), freeSlots: host.freeSlots, isOpen: (row) => host.isOpen(row, key), jump: (label) => host.jumpToLabel(label),
      hover: (labels, on) => lane?.mark(labels, on) }) : null;
    idxBox.replaceChildren(...(index ? [index.el] : []));
  }
  drawLane(); if (!depth) drawIndex();
  return {
    laneBox, idxBox, drawLane, restep, ancestors, depth,
    scale, setScale(v) { own = v; applyScale(laneBox, v); }, // a card's scale (the top lane's follows the tab)
    /** Depth, stores and other lane options changed: redraw this lane and the lanes of the cards already open below it (their expansion stays). */
    relane() { drawLane(); index?.relane(); },
    expandAll: (budget) => index?.expandAll(budget),
    index: () => index,
  };
}
