import type { RpcOutput } from "@getpaseo/plugin";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";
import type { Appearance, RequestRecord, currentRpc } from "../shared/contracts.ts";
import type { Locale } from "./locale.ts";
import { usePulse } from "./motion.ts";
import { Button, Card, HarnessIcon, styles, type Colors } from "./ui.tsx";

const particleColors = ["#38bdf8", "#a78bfa", "#f472b6", "#fbbf24", "#4ade80"];

function RequestCard({ row, colors, locale, fresh, reduced, shake }: {
  row: RequestRecord; colors: Colors; locale: Locale; fresh: boolean; reduced: boolean; shake: number;
}) {
  const { t, number, percent, clock, count } = locale;
  const [expanded, setExpanded] = useState(false);
  const pulse = usePulse(fresh ? row.id : null, reduced, 1800);
  const movement = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!shake || reduced) return;
    movement.setValue(0);
    const animation = Animated.sequence([0.8, -0.7, 0.3, 0].map((toValue) => Animated.timing(movement,
      { toValue, duration: 110, easing: Easing.inOut(Easing.sin), useNativeDriver: true })));
    animation.start();
    return () => animation.stop();
  }, [movement, reduced, shake]);
  const speed = row.tokensPerSecond;
  const approx = row.isEstimatedSpeed ? "≈" : "";
  const measured = (duration?: number | null) => duration != null ? `${approx}${number(duration / 1000)}s` : "—";
  return <Card colors={colors} testID="tps-request">
    <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)} style={{ gap: 5 }}>
      <View style={styles.row}>
        <Animated.View style={{ transform: [{ rotate: movement.interpolate({ inputRange: [-1, 1], outputRange: ["-25deg", "25deg"] }) }] }}>
          <HarnessIcon provider={row.provider} colors={colors} />
        </Animated.View>
        <Text numberOfLines={1} style={[styles.label, { color: colors.foreground, flex: 1 }]}>{row.model || t("unnamed-model")}</Text>
        {row.isSubagent && <Text style={[styles.caption, { color: colors.accent }]}>{t("subagent")}</Text>}
        {row.dataSource === "proxy" && <Text style={[styles.caption, { color: colors.accent }]}>{t("proxy")}</Text>}
        <Text style={[styles.caption, { color: colors.foregroundMuted }]}>{clock(row.completedAt)}</Text>
      </View>
      <Text style={[styles.metric, { color: colors.accent }]}>{speed ? `${approx}${number(speed)} tokens/s` : "— tokens/s"}</Text>
      <View style={styles.wrap}>
        <Text style={[styles.caption, { color: colors.foregroundMuted }]}>{t("output")} {row.outputTokens == null ? "—" : count(row.outputTokens)}</Text>
        <Text style={[styles.caption, { color: colors.foregroundMuted }]}>· {t("duration")} {measured(row.durationMs)}</Text>
        <Text style={[styles.caption, { color: colors.foregroundMuted }]}>{row.firstTokenMs == null ? t("first-token-missing") : t("first-token-short", approx, number(row.firstTokenMs / 1000))}</Text>
        <Text style={[styles.caption, { color: colors.foregroundMuted }]}>· {t("cache-hit")} {row.cacheHitRate == null ? "—" : percent(row.cacheHitRate)}</Text>
      </View>
      {expanded && <Text style={[styles.caption, { color: colors.foregroundMuted }]}>
        {speed && row.durationMs && row.firstTokenMs && row.generationMs && !row.isEstimatedSpeed
          ? t("exact-speed-detail", number(speed), number(row.durationMs / 1000), number(row.firstTokenMs / 1000), number(row.generationMs / 1000))
          : speed && row.durationMs && row.isEstimatedSpeed
            ? row.firstTokenMs
              ? t("estimated-speed-first-token", number(speed), number(row.durationMs / 1000), number(row.firstTokenMs / 1000))
              : t("estimated-speed-duration", number(speed), number(row.durationMs / 1000))
            : t(row.provider === "hermes" ? "hermes-missing-first-token" : "unknown-speed")}
      </Text>}
    </Pressable>
    {fresh && !reduced && <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, {
      opacity: pulse, borderWidth: 1.5, borderRadius: 9, borderColor: "#a78bfa",
    }]}>
      {particleColors.map((color, index) => <Animated.View key={color} style={{ position: "absolute", width: 3, height: 3,
        borderRadius: 3, backgroundColor: color, top: 8 + index * 8, left: `${(index + 1) * 15}%`,
        transform: [{ translateY: pulse.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }],
      }} />)}
    </Animated.View>}
  </Card>;
}

export function Current({ data, colors, locale, refresh, failed, appearance, reduced }: {
  data?: RpcOutput<typeof currentRpc>; colors: Colors; locale: Locale; refresh(): void;
  failed: boolean; appearance: Appearance; reduced: boolean;
}) {
  const { t, clock } = locale;
  const prior = useRef<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [shaking, setShaking] = useState<{ id: string; tick: number }>();
  const records = data?.records ?? [];
  const first = records[0]?.id;
  const visible = records.slice(0, 4).map(({ id }) => id).join(":");

  useEffect(() => {
    if (!first) return;
    if (prior.current && prior.current !== first) setFresh(first);
    prior.current = first;
  }, [first]);
  useEffect(() => {
    if (!visible || !appearance.iconInterval || reduced) return;
    const candidates = visible.split(":");
    let timer: ReturnType<typeof setTimeout>;
    function schedule() {
      timer = setTimeout(() => {
        setShaking({ id: candidates[Math.floor(Math.random() * candidates.length)], tick: Date.now() });
        schedule();
      }, (0.45 + Math.random() * 0.55) * appearance.iconInterval * 1000);
    }
    schedule();
    return () => clearTimeout(timer);
  }, [appearance.iconInterval, reduced, visible]);

  return <View style={{ gap: 8 }} testID="tps-current">
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={[styles.section, { color: colors.foreground }]}>{data?.workspace || t("current-channel")}</Text>
        {data?.updatedAt != null && <Text style={[styles.caption, { color: colors.foregroundMuted }]}>{t("updated-at", clock(data.updatedAt))}</Text>}
      </View>
      <Button label={t("refresh-current")} icon="RefreshCw" compact colors={colors} onPress={refresh} testID="tps-current-refresh" />
    </View>
    {(failed || data?.failed) && <Text accessibilityRole="alert" style={[styles.caption, { color: colors.statusWarning }]}>{t("notice.read-current-failed")}</Text>}
    {!records.length && <Text style={[styles.caption, { color: colors.foregroundMuted }]}
      >{t(!data || data.scanning ? "reading-conversation" : data.workspace ? "empty-current-records" : "notice.no-conversation")}</Text>}
    {records.map((row) => <RequestCard key={row.id} row={row} colors={colors} locale={locale} fresh={row.id === fresh}
      reduced={reduced} shake={shaking?.id === row.id ? shaking.tick : 0} />)}
  </View>;
}
