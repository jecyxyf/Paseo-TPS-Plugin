import type { RpcOutput } from "@getpaseo/plugin";
import { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { windows, type Appearance, type UsageWindow, type Window, type usageRpc } from "../shared/contracts.ts";
import { Activity } from "./activity.tsx";
import type { Locale } from "./locale.ts";
import { useGrowingNumber, usePulse } from "./motion.ts";
import { Button, Card, HarnessIcon, styles, type Colors } from "./ui.tsx";

const shareColors = ["#38bdf8", "#a855f7", "#4ade80", "#fbbf24", "#fb7185", "#2dd4bf", "#818cf8", "#f97316"];
const ranges: Record<Window, number> = { today: 1, week: 7, month: 30, past365: 365 };
const title = (days: number, hourly: boolean, locale: Locale) => new Intl.NumberFormat(locale.language, {
  style: "unit", unit: hourly ? "hour" : "day", unitDisplay: "short",
}).format(days * (hourly ? 24 : 1));

const millions = (value: number, locale: Locale) => `${locale.number(value / 1_000_000)}M`;

function Metric({ title, value, format, colors, reduced }: {
  title: string; value?: number | null; format(value: number): string; colors: Colors; reduced: boolean;
}) {
  const current = useGrowingNumber(value ?? 0, reduced);
  return <View style={[styles.row, { justifyContent: "space-between" }]}>
    <Text style={[styles.label, { color: colors.foregroundMuted, flexShrink: 1 }]}>{title}</Text>
    <Text style={[styles.metric, { color: colors.foreground }]}>{value == null ? "—" : format(current)}</Text>
  </View>;
}

function ModelRow({ row, colors, locale, reduced }: {
  row: { model: string; providers: string[]; requests: number; tokens?: number; speed?: number; estimated?: boolean; color?: string };
  colors: Colors; locale: Locale; reduced: boolean;
}) {
  const { count, t, number } = locale;
  const before = useRef({ requests: row.requests, tokens: row.tokens ?? 0 });
  const [delta, setDelta] = useState<{ count: number; tokens: number; at: number } | null>(null);
  const pulse = usePulse(delta?.at ?? null, reduced, 1600);
  const requests = useGrowingNumber(row.requests, reduced);
  const tokens = useGrowingNumber(row.tokens ?? 0, reduced);
  useEffect(() => {
    const count = row.requests - before.current.requests, tokens = (row.tokens ?? 0) - before.current.tokens;
    before.current = { requests: row.requests, tokens: row.tokens ?? 0 };
    if ((count <= 0 && tokens <= 0) || reduced) { setDelta(null); return; }
    setDelta({ count, tokens, at: Date.now() });
    const timeout = setTimeout(() => setDelta(null), 3000);
    return () => clearTimeout(timeout);
  }, [reduced, row.requests, row.tokens]);

  return <View style={{ gap: 4, paddingVertical: 5, borderBottomWidth: 1, borderColor: colors.border }}>
    {delta && <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: pulse, backgroundColor: colors.surface2 }]} />}
    <View style={styles.row}>
      {row.color && <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: row.color }} />}
      {row.providers.map((provider) => <HarnessIcon key={provider} provider={provider} size={15} colors={colors} />)}
      <Text style={[styles.label, { color: colors.foreground, flex: 1 }]} numberOfLines={1}>{row.model || t("unknown-model")}</Text>
      {row.tokens !== undefined && <Text style={[styles.label, { color: colors.foreground }]}>{millions(tokens, locale)}</Text>}
      {delta && delta.tokens >= 10000 && <Text style={[styles.caption, { color: colors.statusSuccess }]}>+{millions(delta.tokens, locale)}</Text>}
    </View>
    <View style={styles.wrap}>
      <Text style={[styles.caption, { color: colors.foregroundMuted }]}>{t("requests-counted", count(Math.round(requests)))}</Text>
      {delta && delta.count > 0 && <Text style={[styles.caption, { color: colors.statusSuccess }]}>+{count(delta.count)}</Text>}
      <Text style={[styles.caption, { color: colors.foregroundMuted }]}>{row.speed ? `${row.estimated ? "≈" : ""}${number(row.speed)} tokens/s` : "— tokens/s"}</Text>
    </View>
  </View>;
}

function Models({ value, colors, locale, reduced }: { value?: UsageWindow; colors: Colors; locale: Locale; reduced: boolean }) {
  const [speedSort, setSpeedSort] = useState(false);
  const { t, count } = locale;
  const rows = value?.rows ?? [];
  const speeds = new Map(value?.speeds.map((speed) => [speed.model, speed]));
  const listed = rows.reduce((sum, row) => sum + row.tokens, 0);
  const remainder = Math.max(0, (value?.tokens ?? listed) - listed);
  const tokensByModel = new Map<string, number>();
  for (const row of rows) tokensByModel.set(row.model, (tokensByModel.get(row.model) || 0) + row.tokens);
  return <Card colors={colors} testID="tps-models">
    <View style={styles.row}>
      <Text style={[styles.section, { color: colors.foreground, flex: 1 }]}>{t("model-distribution")}</Text>
      <Button label={t("sort-by-usage")} icon="ChartPie" compact colors={colors} selected={!speedSort} onPress={() => setSpeedSort(false)} testID="tps-sort-usage" />
      <Button label={t("sort-by-speed")} icon="Zap" compact colors={colors} selected={speedSort} onPress={() => setSpeedSort(true)} testID="tps-sort-speed" />
    </View>
    {listed > 0 && <View style={{ flexDirection: "row", height: 6, overflow: "hidden", borderRadius: 3 }}>
      {rows.map((row, index) => row.tokens > 0 && <View key={`${row.provider}:${row.model}`} style={{ flex: row.tokens,
        backgroundColor: shareColors[index % shareColors.length] }} />)}
      {remainder > 0 && <View style={{ flex: remainder, backgroundColor: colors.surface2 }} />}
    </View>}
    {speedSort ? value?.speeds.map((row) => <ModelRow key={`speed:${row.model}`} locale={locale} colors={colors} reduced={reduced}
      row={{ model: row.model, providers: row.providers, requests: row.samples, tokens: tokensByModel.get(row.model),
        speed: row.tokensPerSecond, estimated: row.estimated }} />) : rows.map((row, index) => <ModelRow
      key={`usage:${row.provider}:${row.model}`} locale={locale} colors={colors} reduced={reduced} row={{ ...row,
        providers: [row.provider], color: shareColors[index % shareColors.length], speed: speeds.get(row.model)?.tokensPerSecond,
        estimated: speeds.get(row.model)?.estimated }} />)}
    {!(speedSort ? speeds.size : rows.length) && <Text style={[styles.caption, { color: colors.foregroundMuted }]}>{t(speedSort ? "empty-model-speeds" : "empty-usage")}</Text>}
    {!!(speedSort ? value?.speedHidden : value?.hiddenRows) && <Text style={[styles.caption, { color: colors.foregroundMuted }]}>
      {t("model-list-truncated", count((speedSort ? value?.speedHidden : value?.hiddenRows) ?? 0))}</Text>}
    {speedSort && !!value?.speedSparse && <Text style={[styles.caption, { color: colors.foregroundMuted }]}>
      {t("model-speed-insufficient-samples", count(value.speedSparse))}</Text>}
  </Card>;
}

export function Usage({ data, colors, locale, refresh, failed, appearance, reduced }: {
  data?: RpcOutput<typeof usageRpc>; colors: Colors; locale: Locale; refresh(): void;
  failed: boolean; appearance: Appearance; reduced: boolean;
}) {
  const { t, number, count, clock } = locale;
  const [range, setRange] = useState<Window>("today");
  const [hourly, setHourly] = useState(false);
  const summary = data?.summary;
  const value = (hourly ? summary?.hourly.windows : summary?.windows)?.[range];
  return <View style={{ gap: 9 }} testID="tps-usage">
    <Card colors={colors}>
      <View style={styles.row}>
        <Text style={[styles.section, { color: colors.foreground, flex: 1 }]}>{t("usage-overview")}</Text>
        <Button label={t("usage-update-daily")} colors={colors} selected={!hourly} onPress={() => setHourly(false)} testID="tps-daily" />
        <Button label={t("usage-update-hourly")} colors={colors} selected={hourly} onPress={() => setHourly(true)} testID="tps-hourly" />
        <Button label={t("refresh")} icon="RefreshCw" compact colors={colors} onPress={refresh} />
      </View>
      <View style={styles.wrap}>{windows.map((key) => <Button key={key} label={title(ranges[key], hourly, locale)} colors={colors}
        selected={range === key} onPress={() => setRange(key)} testID={`tps-range-${key}`} />)}</View>
      <View key={`${range}:${hourly}`} style={{ gap: 5, paddingVertical: 3 }}>
        <Metric title={t("total-usage")} value={value?.tokens} format={(value) => millions(value, locale)} colors={colors} reduced={reduced} />
        <Metric title={t("request-count")} value={value?.requests} format={(value) => count(Math.round(value))} colors={colors} reduced={reduced} />
        {range === "today" && <Metric title={t("max-speed")} value={value?.maxSpeed?.tokensPerSecond}
          format={(speed) => `${value?.maxSpeed?.estimated ? "≈" : ""}${number(speed)} tokens/s`} colors={colors} reduced={reduced} />}
      </View>
      {summary && <Text style={[styles.caption, { color: colors.foregroundMuted }]}>{t("updated-at", clock(summary.updatedAt, summary.timeZone))} · {summary.timeZone}</Text>}
      {(failed || data?.failed) && <Text accessibilityRole="alert" style={[styles.caption, { color: colors.statusWarning }]}>{t("usage-unavailable")}</Text>}
      {data?.scanning && <Text style={[styles.caption, { color: colors.foregroundMuted }]}>{t("usage-backfill-progress", data.progress.done, data.progress.total)}</Text>}
      {!summary && !failed && !data?.failed && !data?.scanning && <Text style={[styles.caption, { color: colors.foregroundMuted }]}>{t("calculating-usage")}</Text>}
    </Card>
    <Models key={`${range}:${hourly}`} value={value} colors={colors} locale={locale} reduced={reduced} />
    {summary && <Activity summary={summary} colors={colors} locale={locale} appearance={appearance} reduced={reduced} />}
  </View>;
}
