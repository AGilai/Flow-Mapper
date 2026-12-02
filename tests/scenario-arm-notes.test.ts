// 0.72.4: an either/or arm made of plain notes (leaf steps without `over`) was drawn as nothing, so choosing it changed nothing on screen. Sample: certificate-issuer (samples/scenario-arms-demo.json).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex } from '../core/graph-index.ts';
import { trace } from '../core/trace.ts';
import { viewOf } from '../core/trace-view.ts';
import { sampleModel } from './helpers.ts';
// @ts-ignore plain JS module shared with the browser
import { buildLane } from '../web/js/views/flow-lane.js';

const t = trace(buildIndex(sampleModel()), { service: 'certificate-issuer', ingress: 'in.issue' }, { scope: 'full', maxMessages: 800 })!;
const gid = t.decisions![0].group_id;
const drawn = (choose: Record<string, string>) => {
  const v = viewOf(t, { detail: 'full', choose, group: true });
  const lane = buildLane(v.messages, { scope: v.scope, participants: v.participants, decisions: v.decisions });
  return lane.events.filter((e: any) => e.type === 'note').map((e: any) => e.text);
};

test('the sample has one decision with three arms', () => {
  assert.equal(t.decisions!.length, 1);
  assert.deepEqual(t.decisions![0].arms.map((a) => a.arm), ['b1', 'b2', 'b3']);
});

test('choosing an arm changes the notes the flow draws; All draws every arm', () => {
  const b1 = drawn({ [gid]: 'b1' }), b2 = drawn({ [gid]: 'b2' }), b3 = drawn({ [gid]: 'b3' }), all = drawn({ [gid]: 'both' });
  assert.equal(b1.length, 1); assert.match(b1[0], /sign the certificate/);
  assert.equal(b2.length, 1); assert.match(b2[0], /reject the request/);
  assert.equal(b3.length, 1); assert.match(b3[0], /retry later/);
  assert.equal(all.length, 3);
});
