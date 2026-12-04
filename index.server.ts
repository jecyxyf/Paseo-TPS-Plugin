import type { PluginServerContext } from "@getpaseo/plugin/server";
import { collectionSettings, currentRpc, usageRpc } from "./shared/contracts.ts";
import { createCollection } from "./server/collection.ts";
import { createWorkspaceLookup } from "./server/workspace.ts";

export default function contribute(server: PluginServerContext) {
  const collection = createCollection();
  const readWorkspace = createWorkspaceLookup();
  const settings = server.registerSettings(collectionSettings);
  const unsubscribe = settings.subscribe((state) => {
    if (state.status === "ready") collection.setTimeZone(state.values.timeZone);
  });
  void settings.read().then((state) => {
    if (state.status === "ready") collection.setTimeZone(state.values.timeZone);
  }).catch(() => { void collection.scan(); });

  server.handle(currentRpc, async ({ workspaceId, agentIds, refresh = false }, context) => {
    const workspace = await readWorkspace(context, workspaceId, agentIds, refresh);
    return collection.current(workspace.name, workspace.directory, workspace.sessions, refresh);
  });
  server.handle(usageRpc, ({ refresh }) => collection.usage(refresh));
  const stopHook = server.addHook("agent.turn.after", async () => { void collection.scan(); });

  return async () => {
    stopHook();
    unsubscribe();
    await collection.close();
  };
}
