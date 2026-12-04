import type { PluginClientContext } from "@getpaseo/plugin/client";
import { CollectionSettings } from "./client/collection-settings.tsx";
import { addExplorerTabs, panelId } from "./client/explorer.ts";
import { Panel } from "./client/panel.tsx";

export default function contribute(client: PluginClientContext) {
  const unregister = client.addWorkspacePanel({ id: panelId, title: "TPS", icon: "Activity", locations: ["explorer"], Component: Panel });
  const unregisterSettings = client.addSettingsScreen({ id: "collection", title: "TPS Plugin", icon: "Activity", Component: CollectionSettings });
  const stop = addExplorerTabs(client);
  return async () => {
    unregister();
    unregisterSettings();
    await stop();
  };
}
