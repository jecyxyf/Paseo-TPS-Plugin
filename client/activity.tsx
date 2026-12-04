import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Pressable, ScrollView, Text, View } from "react-native";
import { activityDates } from "../shared/activity.ts";
import type { Appearance, UsageSummary } from "../shared/contracts.ts";
import type { Locale } from "./locale.ts";
import { Card, styles, type Colors } from "./ui.tsx";

const starColors = ["#526290", "#526fbd", "#5ba3ef", "#85e4ee", "#dbcbff"];

export function Activity({ summary, locale, colors, appearance, reduced }: {
  summary: UsageSummary; locale: Locale; colors: Colors; appearance: Appearance; reduced: boolean;
}) {
  const { t, day, count, number } = locale;
  const dates = useMemo(() => activityDates(Date.now(), summary.timeZone), [summary.timeZone, summary.hourly.cutoffAt]);
  const samples = useMemo(() => new Map(summary.daily.map((row) => [row.day, row])), [summary.daily]);
  const [selected, setSelected] = useState<string>();
  const pulse = useRef(new Animated.Value(1)).current;
  const entrance = useRef(new Animated.Value(0)).current;
  const scroll = useRef<ScrollView>(null);
  const max = Math.max(1, ...summary.daily.map(({ tokens }) => tokens));
  const total = summary.daily.reduce((sum, { tokens }) => sum + tokens, 0);

  useEffect(() => {
    if (reduced) { entrance.setValue(1); return; }
    const animation = Animated.timing(entrance, { toValue: 1, duration: 620, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [entrance, reduced]);
  useEffect(() => {
    if (reduced || !appearance.twinkle || !appearance.twinkleSpeed) { pulse.setValue(1); return; }
    const duration = 1000 / appearance.twinkleSpeed;
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 0.4, duration, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration, useNativeDriver: true }),
    ]));
    animation.start();
    return () => { animation.stop(); pulse.setValue(1); };
  }, [appearance.twinkle, appearance.twinkleSpeed, pulse, reduced]);
  const description = (date: string) => {
    const item = samples.get(date);
    return item?.tokens ? t("heatmap-day-usage", day(date), `${number(item.tokens / 1e6)}M`, count(item.requests)) : t("heatmap-day-empty", day(date));
  };

  return <Card colors={colors} testID="tps-activity">
    <Text style={[styles.section, { color: colors.foreground }]}>{t("usage-heatmap")}</Text>
    <Text style={[styles.caption, { color: colors.foregroundMuted }]}>{t("recent-usage-total", `${number(total / 1e6)}M`, count(summary.daily.filter((row) => row.tokens > 0).length))}</Text>
    <Animated.View style={{ opacity: entrance, transform: [{ translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }) }] }}>
      <ScrollView ref={scroll} horizontal onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
        accessibilityLabel={t("heatmap-label")} showsHorizontalScrollIndicator>
        <View style={{ flexDirection: "row", gap: 3, paddingBottom: 6 }}>
          {Array.from({ length: Math.ceil(dates.length / 7) }, (_, col) => <View key={dates[col * 7]} style={{ gap: 3 }}>
            {dates.slice(col * 7, col * 7 + 7).map((date, row) => {
              const tokens = samples.get(date)?.tokens ?? 0;
              const level = Math.min(starColors.length - 1, Math.floor(Math.sqrt(tokens / max) * starColors.length));
              const twinkles = tokens > 0 && ((col * 7 + row) * 37 % 100) / 100 < appearance.twinkle;
              return <Pressable key={date} accessibilityRole="button" accessibilityLabel={description(date)} onPress={() => setSelected(date)}>
                <Animated.View style={{ width: 11, height: 11, borderRadius: 3, borderWidth: selected === date ? 1 : 0,
                  borderColor: colors.accent, backgroundColor: tokens ? starColors[level] : colors.surface2, opacity: twinkles ? pulse : 1 }} />
              </Pressable>;
            })}
          </View>)}
        </View>
      </ScrollView>
    </Animated.View>
    <View style={styles.row}>
      <Text style={[styles.caption, { color: colors.foregroundMuted }]}>{t("heatmap-less")}</Text>
      {starColors.map((color) => <View key={color} style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: color }} />)}
      <Text style={[styles.caption, { color: colors.foregroundMuted }]}>{t("heatmap-more")}</Text>
    </View>
    {selected && <Text style={[styles.caption, { color: colors.foreground }]}>{description(selected)}</Text>}
  </Card>;
}
