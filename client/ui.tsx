import type { PluginTheme } from "@getpaseo/plugin";
import { Icon } from "@getpaseo/plugin/client/ui";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Appearance } from "../shared/contracts.ts";
import sprite from "./harness-icons.svg";

const definitions = sprite.match(/<defs>[\s\S]*?<\/defs>/)?.[0] ?? "";
const icons = new Map([...sprite.matchAll(/<symbol id="harness-([^"]+)" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/g)].map(([, id, box, paths]) => [
  id, { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${definitions}${paths}</svg>` },
]));

export function palette(theme: PluginTheme, appearance: Appearance) {
  const nativeColor = appearance.card || theme.colors.surface1;
  const card = /^#[\da-f]{6}$/i.test(nativeColor)
    ? nativeColor + Math.round(appearance.opacity * 255).toString(16).padStart(2, "0") : nativeColor;
  return { ...theme.colors, foreground: appearance.text || theme.colors.foreground,
    accent: appearance.accent || theme.colors.accent, icon: appearance.icon || theme.colors.foregroundMuted, card };
}

export type Colors = ReturnType<typeof palette>;

export function HarnessIcon({ provider, size = 18, colors }: { provider: string; size?: number; colors: Colors }) {
  const icon = icons.get(provider === "opencode2" ? "opencode" : provider) ?? icons.get("default")!;
  return <Icon icon={icon} size={size} color={colors.icon} />;
}

export function Button({ label, icon, colors, onPress, selected, compact = false, disabled = false, testID }: {
  label: string; icon?: string; colors: Colors; onPress: () => void; selected?: boolean; compact?: boolean; disabled?: boolean; testID?: string;
}) {
  const ink = selected ? colors.accent : colors.foreground;
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected, disabled }}
    onPress={onPress} disabled={disabled} style={({ pressed }) => [styles.button, {
      borderColor: selected ? colors.accent : colors.border,
      backgroundColor: selected || pressed ? colors.surface2 : colors.card,
      opacity: disabled ? 0.5 : 1,
    }]}>
    {icon && <Icon name={icon} size={15} color={selected ? colors.accent : colors.icon} />}
    {(!icon || !compact) && <Text numberOfLines={1} style={{ color: ink, fontSize: 12 }}>{label}</Text>}
  </Pressable>;
}

export function Card({ colors, children, testID }: { colors: Colors; children: ReactNode; testID?: string }) {
  return <View testID={testID} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>{children}</View>;
}

export const styles = StyleSheet.create({
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, minHeight: 31, paddingHorizontal: 8, borderRadius: 7, borderWidth: 1 },
  card: { borderWidth: 1, borderRadius: 9, padding: 10, gap: 7, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: 7 },
  wrap: { flexDirection: "row", alignItems: "center", gap: 5, flexWrap: "wrap" },
  caption: { fontSize: 11, lineHeight: 17 },
  label: { fontSize: 12, fontWeight: "600" },
  section: { fontSize: 14, fontWeight: "700" },
  metric: { fontSize: 16, fontWeight: "700", fontVariant: ["tabular-nums"] },
});
