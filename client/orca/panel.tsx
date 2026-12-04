import { defineTranslations, openExternalUrl, useAgents, useRpc, useSettings, useTranslation,
  type PluginWorkspacePanelProps } from "@getpaseo/plugin/client";
import { useEffect, useRef, useState } from "react";
import { processColor, useColorScheme, View } from "react-native";
import type { output } from "zod";
import { currentRpc, defaultDisplay, displaySettings, languages, pages, usageRpc,
  type Display, type Language, type Page } from "../../shared/contracts.ts";
import { usePolling } from "../data.ts";
import sprite from "../harness-icons.svg";
import { languageName, localeStrings } from "../locale.ts";
import { mountOrcaPanel, type ColorScheme } from "../web.ts";
import { flags } from "./assets.ts";
import type { OrcaBridge } from "./runtime.mjs";

const translations = defineTranslations({ resources: { en: { name: "TPS Plugin" } } });
const version = "0.0.1";
const options = languages.map((code) => ({ code, name: languageName(code), flag: flags[code] }));
const icons = sprite.replace(/^\s*<svg[^>]*>|<\/svg>\s*$/g, "");
type Current = output<typeof currentRpc.output>;

function channelState(instanceId: string, locale: Language, data: Current | undefined, failed = false) {
  const strings = localeStrings(locale);
  return {
    instanceId, generation: 0, records: data?.records ?? [], loading: data?.scanning ?? !failed,
    updatedAt: data?.updatedAt, emptyMessage: data?.workspace ? undefined : strings["notice.no-conversation"],
    warnings: failed || data?.failed ? [strings["notice.read-current-failed"]] : [],
  };
}

export function OrcaPanel({ workspaceId, host, theme, onFailure }: PluginWorkspacePanelProps & { onFailure(): void }) {
  const { locale: appLanguage } = useTranslation(translations);
  const settings = useSettings(displaySettings);
  const display = settings.status === "ready" ? settings.values : defaultDisplay;
  const language = display.language || languages.find((code) => code === appLanguage)
    || languages.find((code) => code === appLanguage.split("-")[0]) || (appLanguage.startsWith("zh") ? "zh-CN" : "en");
  const frameParent = useRef<View>(null);
  const [page, setPage] = useState<Page | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(null);
  const systemScheme = useColorScheme();
  const surface = processColor(theme.colors.surface0);
  const brightness = typeof surface === "number"
    ? ((surface >>> 16) & 255) * 0.299 + ((surface >>> 8) & 255) * 0.587 + (surface & 255) * 0.114 : null;
  const scheme: ColorScheme = brightness === null ? systemScheme || "light" : brightness < 128 ? "dark" : "light";
  const activeLanguage = selectedLanguage ?? language;
  const agents = useAgents({ hosts: [host.id], where: (agent) => agent.workspaceId === workspaceId });
  const agentIds = agents.slice(0, 100).map(({ id }) => id);
  const readCurrent = useRpc(currentRpc);
  const readUsage = useRpc(usageRpc);
  const current = usePolling(readCurrent, (refresh) => ({ workspaceId, agentIds, refresh }),
    page === "current-data" ? JSON.stringify([workspaceId, agentIds]) : null, 1000);
  const usage = usePolling(readUsage, (refresh) => ({ refresh }), page === "personal-stats" ? "usage" : null, 2000);
  const state = useRef({ settings, display, activeLanguage, scheme, agentIds, readCurrent, readUsage, onFailure });
  state.current = { settings, display, activeLanguage, scheme, agentIds, readCurrent, readUsage, onFailure };
  const instanceId = JSON.stringify([host.id, workspaceId]);
  const events = useRef(new Map<string, Set<(payload: unknown) => void>>()).current;
  const canMount = settings.status !== "loading";

  useEffect(() => {
    if (!canMount) return;
    let disposed = false;
    let writes = Promise.resolve();
    function save(patch: Partial<Display>) {
      const operation = writes.then(async () => {
        const latest = state.current.settings;
        if (disposed || latest.status !== "ready" || !await latest.save({ ...latest.values, ...patch }, latest.revision)) {
          throw new Error("TPS preferences could not be saved");
        }
      });
      writes = operation.catch(() => {});
      return operation;
    }
    const on: OrcaBridge["on"] = (event, listener) => {
      const listeners = events.get(event) ?? new Set();
      listeners.add(listener);
      events.set(event, listeners);
      return { dispose() { listeners.delete(listener); } };
    };
    const bridge: OrcaBridge = {
      on,
      shell: { openExternal: openExternalUrl },
      plugin: {
        on,
        async request(method, input) {
          const latest = state.current;
          switch (method) {
            case "tps.locale": {
              const code = languages.find((language) => language === input?.code) ?? latest.activeLanguage;
              if (input?.code) {
                await save({ language: code });
                if (!disposed) setSelectedLanguage(code);
              }
              return { code, strings: localeStrings(code), options, pluginVersion: version, icons };
            }
            case "tps.panel-view": {
              const requested = input?.view === "usage" ? "personal-stats" : input?.view;
              const page = pages.find((value) => value === requested) ?? latest.display.page;
              if (!disposed) setPage(page);
              if (input) await save({ page });
              return { view: page === "personal-stats" ? "usage" : page };
            }
            case "tps.state":
            case "tps.refresh": {
              const data = await latest.readCurrent({ workspaceId, agentIds: latest.agentIds, refresh: method === "tps.refresh" });
              return channelState(instanceId, state.current.activeLanguage, data);
            }
            case "tps.summary":
              return (await latest.readUsage({})).summary;
            default:
              throw new Error(`Unknown TPS panel request: ${method}`);
          }
        },
      },
    };
    const preferences = state.current.settings;
    const unmount = mountOrcaPanel(frameParent.current, bridge, () => state.current.scheme,
      preferences.status === "ready" ? preferences.values.appearance : undefined, () => state.current.onFailure());
    return () => { disposed = true; unmount?.(); events.clear(); };
  }, [canMount, events, instanceId, workspaceId]);

  useEffect(() => {
    if (current.data || current.failed) {
      const data = channelState(instanceId, activeLanguage, current.data, current.failed);
      events.get("tps.changed")?.forEach((listener) => listener(data));
    }
  }, [activeLanguage, current.data, current.failed, events, instanceId]);
  useEffect(() => {
    if (usage.data?.summary) events.get("tps.usage.changed")?.forEach((listener) => listener(usage.data?.summary));
  }, [events, usage.data]);
  useEffect(() => {
    events.get("theme")?.forEach((listener) => listener({ colorScheme: scheme }));
  }, [events, scheme]);

  return <View ref={frameParent} testID="tps-panel" style={{ flex: 1, overflow: "hidden", backgroundColor: theme.colors.surface0 }} />;
}
