// 0.72.5: a Scenario choice applies inside the async flows too. The decision lives in the consumer behind a topic and a queue (a lookalike: demo-sc-pub -> topic -> queue -> demo-sc-worker),
// not in the tab's own flow; the drawn async flow, its row summary and the popover's "where" all follow the choice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex } from '../core/graph-index.ts';
import { trace } from '../core/trace.ts';
import { viewOf } from '../core/trace-view.ts';
import { sampleModel } from './helpers.ts';
// @ts-ignore plain JS modules shared with the browser
import { asyncTree } from '../web/js/views/flow-async.js';
// @ts-ignore
import { subRequest } from '../web/js/views/flow-sub.js';
// @ts-ignore
import { homes, rowOfHome, whereText } from '../web/js/views/flow-scenario-where.js';
// @ts-ignore
import { createScenarios } from '../web/js/views/flow-scenario-state.js';

const g = buildIndex(sampleModel());
const tab = () => trace(g, { service: 'demo-sc-pub', ingress: 'in.changed' }, { scope: 'full', maxMessages: 800 })!;
const dec = () => tab().decisions!.find((d: any) => d.name?.includes('Indexing') || d.llm_name?.includes('Indexing') || d.arms.some((a: any) => a.arm === 'indexed'))!;
const text = (t: any) => t.messages.map((m: any) => `${m.kind}:${m.label ?? ''}`).join(' | ');

test('the decision is in the consumer: the tab view has it, the tab\'s own flow does not', () => {
  const t = tab(), d = dec();
  assert.ok(d, 'the tab offers the downstream decision');
  const home = homes(t.messages).get(d.group_id);
  assert.equal(home?.service, 'demo-sc-worker');
  const row = rowOfHome(home, asyncTree(t.messages).rows);
  assert.equal(row?.label, '1');
  assert.match(whereText(home, row, ''), /^in demo-sc-worker · async flow 1$/);
});

test('the row\'s summary follows the choice (it did before the fix)', () => {
  const t = tab(), d = dec(), rows = (arm: string) => asyncTree(viewOf(t, { detail: 'external', choose: { [d.group_id]: arm } }).messages).rows;
  assert.notEqual(rows('plain')[0].summary, rows('indexed')[0].summary);
});

test('the async flow\'s own trace follows the tab\'s choice when the request carries it', () => {
  const t = tab(), d = dec(), row = asyncTree(t.messages).rows[0];
  const own = (arm: string | null) => { const req = subRequest(row, { choose: arm ? `${d.group_id}:${arm}` : null }); assert.equal(!!req.choose, !!arm); return trace(g, { service: req.service, ingress: req.ingress, event: req.event ?? undefined }, { scope: 'full', maxMessages: 800 })!; };
  const draw = (arm: string | null) => text(viewOf(own(arm), { detail: 'full', choose: arm ? { [d.group_id]: arm } : {} }));
  const plain = draw('plain'), indexed = draw('indexed'), none = draw(null);
  assert.notEqual(plain, indexed, 'choosing the other arm changes the drawing');
  assert.equal(none, plain, 'no choice = the first arm');
  assert.match(indexed, /rebuildIndex|write index/);
  assert.doesNotMatch(plain, /rebuildIndex|write index/);
  assert.match(text(viewOf(own('both'), { detail: 'full', choose: { [d.group_id]: 'both' } })), /write index/);
});

test('subRequest without a choice is what it was (no choose key, same cache key)', () => {
  const r = subRequest({ service: 's', ingress: 'i', event: null }, { frontier: false });
  assert.equal('choose' in r, false);
});

test('a tab opened from an async row starts with the origin tab\'s choices, silently', () => {
  const t = tab(), d = dec(), sc = createScenarios(new URLSearchParams(), 'a', () => 'external');
  const o = sc.of('a'); o.decisions = t.decisions; o.chosen = new Map([[d.group_id, 'indexed']]);
  sc.inherit('b', 'a');
  const s = sc.of('b');
  assert.equal(s.inherited, true);
  assert.match(s.rawCh, /:indexed$/);
  sc.inherit('b', 'zzz'); // an unknown origin or an existing tab changes nothing
  assert.match(sc.of('b').rawCh, /:indexed$/);
});
