// CR #153 follow-up: the hover card of a store head (instance, owner) and the default-off instance row.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { storeCardable, storeCardModel } from '../web/js/views/head-card-pure.js';
import { nonDefault } from '../web/js/views/flow-view-pure.js';
import { storeRowStored } from '../web/js/views/flow-prefs.js';
import { stripMarkdown } from '../core/markdown-strip.ts';

const r = { kind: 'resource', storeKind: 'redis', store: 'r1', group: 'redis:r1', label: 'user:{id}', owner: 'cache-svc' };

test('a store head shows the card with name, Type, Instance, Owner and description', () => {
  assert.ok(storeCardable(r) && !storeCardable({ kind: 'service', service: 'a' }) && !storeCardable(null));
  const a = storeCardModel(r, 'The **cache**', stripMarkdown);
  assert.deepEqual([a.name, a.type, a.instance, a.owner, a.text, a.empty], ['user:{id}', 'Redis key', 'redis: r1', 'cache-svc', 'The cache', false]);
});

test('a store without an owner or a description; a folded stack; an unknown kind', () => {
  const b = storeCardModel({ ...r, owner: null, storeKind: 'mongodb', store: 'm1', label: 'users' }, undefined, stripMarkdown);
  assert.deepEqual([b.type, b.instance, b.owner, b.empty], ['Mongo collection', 'mongodb: m1', null, true]);
  const d = storeCardModel({ ...r, stack: true, collections: 7 }, '', stripMarkdown);
  assert.deepEqual([d.name, d.type], ['r1 (7 collections)', 'Redis key (folded)']);
  assert.equal(storeCardModel({ ...r, storeKind: 'dynamodb' }, '', stripMarkdown).type, 'DynamoDB table');
  assert.equal(storeCardModel({ ...r, storeKind: 'neo4j' }, '', stripMarkdown).type, 'neo4j');
});

test('the store instance row is off by default; only an explicit on is a non-default', () => {
  assert.ok(!nonDefault({}).includes('Store instance row') && !nonDefault({ storeRow: false }).includes('Store instance row'));
  assert.ok(nonDefault({ storeRow: true }).includes('Store instance row'));
  assert.equal(storeRowStored(), false, 'nothing stored: off');
});
