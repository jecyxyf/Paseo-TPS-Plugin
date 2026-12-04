import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { createCollection } from '../server/collection.ts';
import { openTokensManagerDb } from '../server/orca/database.mjs';
import { sessionFromAgent } from '../server/workspace.ts';
import { activityDates } from '../shared/activity.ts';
import { currentRpc, usageRpc } from '../shared/contracts.ts';

test('workspace requests are capped, scoped and remain readable after reopening the local index', async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), 'paseo-tps-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const at = Date.UTC(2026, 11, 4, 12, 30);
  const first = path.join(root, 'first');
  const second = path.join(root, 'second');
  const db = openTokensManagerDb(root, { timeZone: 'UTC' });
  const rows = Array.from({ length: 102 }, (_, index) => ({
    id: `request-${index}`, provider: 'codex', model: 'fixture', sessionId: 'native-session', cwd: first,
    completedAt: at - 7_200_000 + index * 1000, outputTokens: 220, freshInputTokens: 30,
    cacheReadTokens: 12, cacheCreationTokens: 8, cacheHitRate: 0.24, tokensPerSecond: 44,
    durationMs: 5000, isEstimatedSpeed: true,
  }));
  db.commitSource('one-log', 'current', rows, at);
  db.commitSource('one-log', 'current', rows, at);
  db.commitSource('other-log', 'current', [{ ...rows[0], id: 'other', cwd: second, sessionId: 'other-session' }], at);
  db.finishScan(at);
  db.close();

  const collection = createCollection(root, () => at);
  try {
    const current = currentRpc.output.parse(await collection.current('First', first, []));
    assert.equal(current.records.length, 100);
    assert.equal(current.records[0].tokensPerSecond, 44);
    assert.equal(current.records[0].isEstimatedSpeed, true);
    assert.equal(current.records[0].cacheHitRate, 0.24);
    assert.equal(current.records[0].completedAt, rows.at(-1).completedAt);
    assert.notEqual(current.records[0].id, rows.at(-1).id);
    assert.equal('sessionId' in current.records[0], false);
    assert.equal((await collection.current('Second', second, [])).records.length, 1);
    assert.equal((await collection.current('Matched by ID', null, [{ provider: 'codex', sessionId: 'native-session' }])).records.length, 100);
    assert.deepEqual((await collection.current(null, null, [])).records, []);

    const { summary } = usageRpc.output.parse(collection.usage());
    assert.equal(summary.windows.today.requests, 103);
    assert.equal(summary.windows.today.tokens, 103 * 270);
    assert.equal(summary.hourly.windows.today.tokens, summary.windows.today.tokens);
    assert.equal(summary.windows.past365.rows[0].model, 'fixture');
    assert.equal(summary.windows.today.speeds[0].tokensPerSecond, 44);
    assert.equal(summary.windows.today.maxSpeed.estimated, true);
    assert.equal(summary.daily[0].requests, 103);
  } finally {
    await collection.close();
  }
});

test('prioritizes the native session and accepts only agents in the selected workspace', () => {
  const agent = { workspaceId: 'one', provider: 'codex',
    persistence: { provider: 'codex', sessionId: 'paseo-id', nativeHandle: 'thread-id' },
    runtimeInfo: { provider: 'codex', sessionId: 'runtime-id' } };
  assert.equal(sessionFromAgent(agent, 'one').sessionId, 'thread-id');
  assert.equal(sessionFromAgent(agent, 'two'), null);
  assert.equal(sessionFromAgent({ workspaceId: 'one', provider: 'unsupported' }, 'one'), null);
});

test('the activity map keeps 365 unique calendar days across time zone boundaries', () => {
  const at = Date.UTC(2026, 11, 3, 23, 30);
  const days = activityDates(at, 'Asia/Shanghai');
  assert.equal(new Set(days).size, 365);
  assert.equal(days.at(-1), '2026-12-04');
  assert.equal(activityDates(at, 'America/Los_Angeles').at(-1), '2026-12-03');
});
