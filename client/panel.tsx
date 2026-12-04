import { defineTranslations, openExternalUrl, useAgents, useRpc, useSettings, useTranslation,
  type PluginWorkspacePanelProps } from "@getpaseo/plugin/client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { currentRpc, defaultDisplay, displaySettings, languages, pages, usageRpc,
  type Appearance, type Display, type Language, type Page } from "../shared/contracts.ts";
import { Current } from "./current.tsx";
import { usePolling } from "./data.ts";
import { createLocale, languageName } from "./locale.ts";
import { useReducedMotion } from "./motion.ts";
import { OrcaPanel } from "./orca/panel.tsx";
import { Backdrop, Preferences } from "./preferences.tsx";
import { Button, palette, styles } from "./ui.tsx";
import { Usage } from "./usage.tsx";
import { readBackground } from "./web.ts";

const appLanguages = defineTranslations({ resources: { en: { name: "TPS Plugin" } } });
const repository = "https://github.com/jecyxyf/Paseo-TPS-Plugin";

export function Panel(props: PluginWorkspacePanelProps) {
  const [webFailed, setWebFailed] = useState(false);
  if (props.layout.platform === "web" && !webFailed) {
    return <OrcaPanel key={JSON.stringify([props.host.id, props.workspaceId])} {...props} onFailure={() => setWebFailed(true)} />;
  }
  return <NativePanel {...props} />;
}

function NativePanel({ workspaceId, host, theme }: PluginWorkspacePanelProps) {
  const { locale: appLanguage } = useTranslation(appLanguages);
  const settings = useSettings(displaySettings);
  const saved = settings.status === "ready" ? settings.values : defaultDisplay;
  const [page, setPage] = useState<Page | null>(null);
  const [modal, setModal] = useState<"theme" | "language" | null>(null);
  const [background, setBackground] = useState(readBackground);
  const [preview, setPreview] = useState<{ appearance: Appearance; image: string | null } | null>(null);
  const [saveError, setSaveError] = useState(false);
  const lastSave = useRef("");
  const reduced = useReducedMotion();
  const display = { ...saved, page: page ?? saved.page };
  const auto = languages.find((code) => code === appLanguage) || languages.find((code) => code === appLanguage.split("-")[0]);
  const language: Language = display.language || auto || (appLanguage.startsWith("zh") ? "zh-CN" : "en");
  const locale = useMemo(() => createLocale(language), [language]);
  const { t } = locale;
  const appearance = preview?.appearance || display.appearance;
  const colors = palette(theme, appearance);

  const agents = useAgents({ hosts: [host.id], where: (agent) => agent.workspaceId === workspaceId });
  const agentIds = agents.slice(0, 100).map(({ id }) => id);
  const current = usePolling(useRpc(currentRpc), (refresh) => ({ workspaceId, agentIds, refresh }),
    display.page === "current-data" ? JSON.stringify([workspaceId, agentIds]) : null, 1000);
  const usage = usePolling(useRpc(usageRpc), (refresh) => ({ refresh }), display.page === "personal-stats" ? "usage" : null, 2000);

  async function save(value: Display) {
    if (settings.status !== "ready") return false;
    const saved = await settings.save(value, settings.revision);
    setSaveError(!saved);
    return saved;
  }
  useEffect(() => {
    if (page === null || settings.status !== "ready" || settings.saving || page === settings.values.page) return;
    const key = `${settings.revision}:${page}`;
    if (lastSave.current === key) return;
    lastSave.current = key;
    void save({ ...settings.values, page });
  }, [page, settings.status === "ready" ? settings.revision : "", settings.saving]);

  return <View testID="tps-panel" style={{ flex: 1, backgroundColor: colors.surface0, overflow: "hidden" }}>
    <Backdrop uri={preview ? preview.image : background} value={appearance} />
    <View style={{ padding: 9, gap: 8 }}>
      <View style={styles.row}>
        <Text style={[styles.section, { flex: 1, color: colors.foreground }]}>TPS Plugin</Text>
        <Button label={t("star-repository")} icon="Star" colors={colors} compact onPress={() => { void openExternalUrl(repository).catch(() => {}); }} />
        <Button label={t("choose-language", languageName(language))} icon="Languages" colors={colors} compact onPress={() => setModal("language")} />
        <Button label={t("theme-title")} icon="Palette" colors={colors} compact onPress={() => setModal("theme")} />
      </View>
      <View accessibilityRole="tablist" accessibilityLabel={t("panel-tabs")} style={styles.wrap}>
        {pages.map((key) => <Button key={key} label={t(key)} colors={colors} selected={display.page === key} testID={`tps-tab-${key}`}
          onPress={() => { setSaveError(false); setPage(key); }} />)}
      </View>
      {saveError && <Text accessibilityRole="alert" style={[styles.caption, { color: colors.statusWarning }]}>{t("settings-bg-error-save")}</Text>}
    </View>
    {display.page === "leaderboard" ? <View style={{ flex: 1 }} testID="tps-leaderboard" /> :
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 9, paddingBottom: 12 }} keyboardShouldPersistTaps="handled">
        {display.page === "current-data" ? <Current key={workspaceId} data={current.data} colors={colors} locale={locale}
          refresh={current.refresh} failed={current.failed} appearance={appearance} reduced={reduced} /> :
          <Usage data={usage.data} colors={colors} locale={locale} refresh={usage.refresh} failed={usage.failed} appearance={appearance} reduced={reduced} />}
      </ScrollView>}
    {modal && <Preferences key={modal} kind={modal} close={() => { setPreview(null); setModal(null); }} display={display} save={save}
      background={background} setBackground={setBackground} colors={colors} locale={locale} preview={setPreview} />}
  </View>;
}
