import type { PluginClientContext } from "@getpaseo/plugin/client";

export const panelId = "tps";
const qualifiedPanelId = `tps-plugin/${panelId}`;
const pageSize = 200;
type Workspace = { id: string; background?: boolean; archivingAt?: string | null };

export function addExplorerTabs(client: Pick<PluginClientContext, "paseo" | "workspaceLayout">) {
  const workspaces = client.paseo.workspaces;
  const handled = new Set<string>();
  const pending = new Map<string, () => void>();
  let stopped = false;
  let release: (() => Promise<void>) | undefined;

  function forget(id: string) {
    pending.get(id)?.();
    pending.delete(id);
    handled.delete(id);
  }

  function consider({ id, background, archivingAt }: Workspace) {
    if (stopped || background || archivingAt || handled.has(id) || pending.has(id)) return;
    const layout = client.workspaceLayout(id);

    function addWhenReady() {
      const state = layout.get();
      if (!state.panes.length) return false; // Workspace or saved layout is still loading.
      forget(id);
      handled.add(id);
      if (!state.tabs.some((tab) => tab.panelId === qualifiedPanelId)) {
        layout.open({ panelId }, { placement: { type: "explorer" }, intent: "background" });
      }
      return true;
    }

    if (!addWhenReady()) pending.set(id, layout.subscribe(addWhenReady));
  }

  async function attach() {
    // The SDK registers contributions after the entry point returns. Wait for the directory RPC
    // before opening the new panel, and let Paseo restore saved layouts before adding tabs.
    const first = await workspaces.list({ page: { limit: pageSize }, subscribe: {} });
    if (stopped) { await first.subscription.release(); return; }
    const stopUpdates = first.subscription.subscribe({
      snapshot: ({ entries }) => entries.forEach(consider),
      update(message) {
        if (message.type !== "workspace_update") return;
        const { payload } = message;
        if (payload.kind === "upsert") consider(payload.workspace);
        else forget(payload.id);
      },
    });
    release = async () => {
      stopUpdates();
      await first.subscription.release();
    };
    let cursor = first.pageInfo.nextCursor;
    while (cursor && !stopped) {
      const page = await workspaces.list({ page: { limit: pageSize, cursor } });
      page.entries.forEach(consider);
      cursor = page.pageInfo.nextCursor;
    }
  }

  void attach().catch((error) => { if (!stopped) console.warn("TPS could not add Explorer tabs", error); });
  return async () => {
    stopped = true;
    for (const unsubscribe of pending.values()) unsubscribe();
    pending.clear();
    await release?.();
  };
}
