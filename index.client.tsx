import type { PluginClientContext } from "@getpaseo/plugin/client";
import { addExplorerTabs, panelId } from "./client/explorer.ts";
import { Panel } from "./client/panel.tsx";

export default function contribute(client: PluginClientContext) {
  const unregister = client.addWorkspacePanel({ id: panelId, title: "TPS", icon: "Activity", locations: ["explorer"], Component: Panel });
  const stop = addExplorerTabs(client);
  return async () => {
    unregister();
    await stop();
  };
}
