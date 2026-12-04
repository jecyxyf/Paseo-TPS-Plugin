import { defineTranslations, useSettings, useTranslation, type PluginSurfaceProps } from "@getpaseo/plugin/client";
import { useEffect, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { collectionSettings, defaultDisplay } from "../shared/contracts.ts";
import { Button, palette, styles } from "./ui.tsx";

const translations = defineTranslations({ resources: {
  en: { title: "Statistics time zone", invalid: "Enter a time zone such as Asia/Shanghai.", save: "Save", failed: "Could not save the time zone." },
  "zh-CN": { title: "统计时区", invalid: "请输入有效时区，例如 Asia/Shanghai。", save: "保存", failed: "无法保存时区。" },
  "zh-TW": { title: "統計時區", invalid: "請輸入有效的時區，例如 Asia/Shanghai。", save: "儲存", failed: "無法儲存時區。" },
} });

export function CollectionSettings({ theme }: PluginSurfaceProps) {
  const settings = useSettings(collectionSettings);
  const { t } = useTranslation(translations);
  const value = settings.status === "ready" ? settings.values.timeZone : "";
  const [zone, setZone] = useState(value);
  const [error, setError] = useState("");
  const colors = palette(theme, defaultDisplay.appearance);
  useEffect(() => setZone(value), [value]);

  async function save() {
    if (settings.status !== "ready") return;
    const parsed = collectionSettings.schema.safeParse({ timeZone: zone });
    if (!parsed.success) { setError(t("invalid")); return; }
    setError(await settings.save(parsed.data, settings.revision) ? "" : t("failed"));
  }

  return <View style={{ padding: 16, gap: 8 }}>
    <Text style={[styles.label, { color: colors.foreground }]}>{t("title")}</Text>
    <TextInput accessibilityLabel={t("title")} value={zone} autoCapitalize="none" autoCorrect={false}
      placeholder="Asia/Shanghai" placeholderTextColor={colors.foregroundMuted} maxLength={100}
      editable={settings.status === "ready"} onChangeText={(text) => { setZone(text); setError(""); }}
      style={{ padding: 8, borderRadius: 6, borderColor: colors.border, borderWidth: 1, color: colors.foreground }} />
    <Button label={t("save")} onPress={() => { void save(); }} colors={colors}
      disabled={settings.status !== "ready" || settings.saving || zone === value} />
    {(error || settings.status === "error") &&
      <Text accessibilityRole="alert" style={[styles.caption, { color: colors.statusDanger }]}>{error || t("failed")}</Text>}
  </View>;
}
