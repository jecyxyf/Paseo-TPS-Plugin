import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import { test } from 'node:test';
import { addExplorerTabs } from '../client/explorer.ts';

test('TPS joins the Explorer once per workspace, including restored and newly known workspaces', async () => {
  const pending = new Map();
  const opened = [];
  const ready = new Set(['existing', 'restored', 'second-page']);
  const restoredTab = { panelId: 'tps-plugin/tps' };
  let update;
  let released = false;
  let listening = false;

  const client = {
    paseo: { workspaces: { async list({ page, subscribe }) {
      if (!subscribe) {
        assert.equal(page.cursor, 'next');
        return { entries: [{ id: 'second-page' }], pageInfo: { nextCursor: null } };
      }
      return {
        pageInfo: { nextCursor: 'next' },
        subscription: {
          subscribe(observer) {
            listening = true;
            update = (workspace) => observer.update({ type: 'workspace_update', payload: { kind: 'upsert', workspace } });
            observer.snapshot({ entries: [
              { id: 'existing' }, { id: 'loading' }, { id: 'restored' }, { id: 'hidden', background: true },
            ] });
            return () => { listening = false; };
          },
          async release() { released = true; },
        },
      };
    } } },
    workspaceLayout(id) {
      return {
        get: () => ({ panes: ready.has(id) ? [{}] : [], tabs: id === 'restored' ? [restoredTab] : [] }),
        subscribe(listener) { pending.set(id, listener); return () => pending.delete(id); },
        open(target, options) { opened.push({ id, target, options }); },
      };
    },
  };
  const stop = addExplorerTabs(client);
  await setImmediate();
  assert.deepEqual(opened.map(({ id }) => id), ['existing', 'second-page']);

  for (const id of ['loading', 'new']) {
    update({ id });
    ready.add(id);
    pending.get(id)();
    update({ id });
  }
  assert.deepEqual(opened.map(({ id }) => id), ['existing', 'second-page', 'loading', 'new']);
  for (const { target, options } of opened) {
    assert.deepEqual(target, { panelId: 'tps' });
    assert.deepEqual(options, { placement: { type: 'explorer' }, intent: 'background' });
  }

  update({ id: 'still-loading' });
  assert.equal(pending.has('still-loading'), true);
  await stop();
  assert.equal(pending.size, 0);
  assert.equal(listening, false);
  assert.equal(released, true);
});
