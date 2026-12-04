import { useSettings } from "@getpaseo/plugin/client";
import { Modal, TextInput } from "@getpaseo/plugin/client/ui";
import { useEffect, useMemo, useRef, useState } from "react";
import { Image, PanResponder, ScrollView, StyleSheet, Text, View } from "react-native";
import { appearance, collectionSettings, languages, type Appearance, type Display } from "../shared/contracts.ts";
import { languageName, type Locale } from "./locale.ts";
import { Button, styles, type Colors } from "./ui.tsx";
import { canPickBackground, pickBackground, storeBackground, watchZoom } from "./web.ts";

type Field = { label: string; key: "text" | "accent" | "icon" | "card" };
const colorsFields: Field[] = [
  { key: "text", label: "settings-color-unselected" }, { key: "accent", label: "settings-color-selected" },
  { key: "icon", label: "settings-icon-color" }, { key: "card", label: "settings-card-color" },
];
type Scale = { key: "opacity" | "twinkle" | "twinkleSpeed" | "iconInterval"; label: string; step: number; max: number; suffix: string };
const sliders: Scale[] = [
  { key: "opacity", label: "settings-card-opacity", step: 0.05, max: 1, suffix: "%" },
  { key: "twinkle", label: "settings-star-ratio", step: 0.05, max: 1, suffix: "%" },
  { key: "twinkleSpeed", label: "settings-star-speed", step: 0.1, max: 2, suffix: "×" },
  { key: "iconInterval", label: "settings-harness-interval", step: 1, max: 10, suffix: "s" },
];
const bounded = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export function Backdrop({ uri, value }: { uri: string | null; value: Appearance }) {
  return uri && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
    <Image source={{ uri }} resizeMode="cover" style={[StyleSheet.absoluteFill, { width: "100%", height: "100%", transform: [
      { translateX: value.backgroundX }, { translateY: value.backgroundY }, { scale: value.zoom },
    ] }]} />
  </View>;
}

function BackgroundEditor({ uri, value, change, colors, locale }: {
  uri: string; value: Appearance; change(patch: Partial<Appearance>): void; colors: Colors; locale: Locale;
}) {
  const preview = useRef<View>(null);
  const latest = useRef({ value, change });
  latest.current = { value, change };
  const origin = useRef({ x: 0, y: 0 });
  const responder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_event, { dx, dy }) => Math.abs(dx) + Math.abs(dy) > 3,
    onPanResponderGrant: () => { origin.current = { x: latest.current.value.backgroundX, y: latest.current.value.backgroundY }; },
    onPanResponderMove: (_event, { dx, dy }) => latest.current.change({
      backgroundX: bounded(origin.current.x + dx, -4000, 4000), backgroundY: bounded(origin.current.y + dy, -4000, 4000),
    }),
  }), []);
  const zoom = (delta: number) => latest.current.change({ zoom: bounded(Math.round((latest.current.value.zoom + delta) * 100) / 100, 0.25, 8) });
  useEffect(() => watchZoom(preview.current, zoom), []);
  const { t, number } = locale;
  return <View style={{ gap: 5 }}>
    <View ref={preview} {...responder.panHandlers} style={{ height: 200, borderRadius: 8, overflow: "hidden", backgroundColor: colors.surface2 }}>
      <Backdrop uri={uri} value={value} />
    </View>
    <Text style={[styles.caption, { color: colors.foregroundMuted }]}>{t("settings-bg-drag-hint")}</Text>
    <View style={styles.wrap}>
      <Button label="−" onPress={() => zoom(-0.1)} colors={colors} />
      <Text style={[styles.label, { color: colors.foreground }]}>{t("settings-bg-zoom")} {number(value.zoom)}×</Text>
      <Button label="+" onPress={() => zoom(0.1)} colors={colors} />
      <Button label={t("settings-bg-reset-position")} onPress={() => change({ zoom: 1, backgroundX: 0, backgroundY: 0 })} colors={colors} />
    </View>
  </View>;
}

export function Preferences({ kind, close, display, save, background, setBackground, colors, locale, preview }: {
  kind: "language" | "theme"; close(): void; display: Display; save(value: Display): Promise<boolean>;
  background: string | null; setBackground(uri: string | null): void; colors: Colors; locale: Locale;
  preview(value: { appearance: Appearance; image: string | null }): void;
}) {
  const { t, number } = locale;
  const settings = useSettings(collectionSettings);
  const [zone, setZone] = useState(settings.status === "ready" ? settings.values.timeZone : "");
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState(display.appearance);
  const [image, setImage] = useState(background);
  const [editing, setEditing] = useState(false);
  const [fields, setFields] = useState(() => Object.fromEntries(colorsFields.map(({ key }) => [key, draft[key] ?? ""])));
  useEffect(() => { if (settings.status === "ready") setZone(settings.values.timeZone); }, [settings.status === "ready" ? settings.revision : ""]);
  const parsedAppearance = useMemo(() => appearance.safeParse({ ...draft,
    ...Object.fromEntries(colorsFields.map(({ key }) => [key, fields[key].trim() || null])),
  }), [draft, fields]);
  useEffect(() => {
    if (kind === "theme" && parsedAppearance.success) preview({ appearance: parsedAppearance.data, image });
  }, [image, kind, parsedAppearance, preview]);

  const change = (patch: Partial<Appearance>) => setDraft((value) => ({ ...value, ...patch }));
  async function selectImage() {
    try {
      const next = await pickBackground();
      if (next) { setImage(next); setEditing(true); setError(null); }
    } catch (error) { setError(error instanceof Error ? t(error.message) : t("settings-bg-error-type")); }
  }
  async function saveTheme() {
    const theme = parsedAppearance;
    const zoneResult = collectionSettings.schema.safeParse({ timeZone: zone });
    if (!theme.success || !zoneResult.success) {
      setError(!theme.success ? "#RRGGBB" : locale.language.startsWith("zh") ? "请输入有效时区，例如 Asia/Shanghai。" : "Enter a time zone such as Asia/Shanghai.");
      return;
    }
    try {
      if (image !== background) storeBackground(image);
    } catch { setError(t("settings-bg-error-save")); return; }
    if (image !== background) setBackground(image);
    if (settings.status === "ready" && settings.values.timeZone !== zoneResult.data.timeZone &&
        !await settings.save(zoneResult.data, settings.revision)) { setError(t("usage-unavailable")); return; }
    if (await save({ ...display, appearance: theme.data })) close();
  }

  return <Modal open title={kind === "theme" ? t("theme-title") : t("choose-language", languageName(locale.language))}
    onOpenChange={(open) => { if (!open) close(); }}>
    <Modal.Content contentContainerStyle={{ padding: 16, gap: 10 }}>
      {kind === "language" ? <ScrollView style={{ maxHeight: 405 }} contentContainerStyle={{ gap: 5 }}>
        {languages.map((code) => <Button key={code} label={languageName(code)} colors={colors} selected={locale.language === code}
          onPress={() => { void save({ ...display, language: code }).then((saved) => { if (saved) close(); }); }} />)}
      </ScrollView> : <>
        {canPickBackground && <>
          <Text style={[styles.label, { color: colors.foreground }]}>{t("settings-bg-image")}</Text>
          <Text style={[styles.caption, { color: colors.foregroundMuted }]}>{t("settings-bg-image-hint")}</Text>
          <View style={styles.wrap}>
            <Button label={t("settings-bg-upload")} icon="Upload" colors={colors} onPress={() => { void selectImage(); }} />
            {image && <Button label={t("settings-bg-edit")} colors={colors} selected={editing} onPress={() => setEditing(!editing)} />}
            {image && <Button label={t("settings-bg-reset")} colors={colors} onPress={() => { setImage(null); setEditing(false); }} />}
          </View>
          {image && editing && <BackgroundEditor uri={image} value={draft} change={change} colors={colors} locale={locale} />}
        </>}
        {colorsFields.map(({ key, label }) => <View key={key} style={styles.row}>
          <Text style={[styles.label, { color: colors.foreground, flex: 1 }]}>{t(label)}</Text>
          <TextInput accessibilityLabel={t(label)} placeholder="#RRGGBB" value={fields[key]} maxLength={7}
            autoCapitalize="none" onChangeText={(value) => setFields({ ...fields, [key]: value })} style={{ width: 125 }} />
          <Button label={t("settings-color-reset")} icon="RotateCcw" compact colors={colors} onPress={() => setFields({ ...fields, [key]: "" })} />
        </View>)}
        {sliders.map(({ key, label, step, max, suffix }) => <View key={key} style={styles.row}>
          <Text style={[styles.label, { color: colors.foreground, flex: 1 }]}>{t(label)}</Text>
          <Button label="−" colors={colors} onPress={() => change({ [key]: bounded(Math.round((draft[key] - step) * 100) / 100, 0, max) })} />
          <Text style={[styles.label, { color: colors.foreground, minWidth: 45, textAlign: "center" }]}>
            {number(draft[key] * (suffix === "%" ? 100 : 1))}{suffix}</Text>
          <Button label="+" colors={colors} onPress={() => change({ [key]: bounded(Math.round((draft[key] + step) * 100) / 100, 0, max) })} />
        </View>)}
        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.foreground }]}>{locale.language.startsWith("zh") ? "统计时区" : "Time zone"}</Text>
          <TextInput accessibilityLabel={locale.language.startsWith("zh") ? "统计时区" : "Time zone"} style={{ flex: 1 }}
            autoCapitalize="none" placeholder="Asia/Shanghai" value={zone} onChangeText={setZone} />
        </View>
        {error && <Text accessibilityRole="alert" style={{ color: colors.statusDanger }}>{error}</Text>}
        <Button label={t("settings-bg-save")} colors={colors} onPress={() => { void saveTheme(); }} testID="tps-save-theme" />
      </>}
    </Modal.Content>
  </Modal>;
}
