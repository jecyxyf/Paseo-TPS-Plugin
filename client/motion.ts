import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing } from "react-native";

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (active) setReduced(value); });
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    return () => { active = false; subscription.remove(); };
  }, []);
  return reduced;
}

export function usePulse(pulseKey: string | number | null, reduced: boolean, duration = 1000) {
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (pulseKey === null || reduced) return;
    opacity.setValue(1);
    const animation = Animated.timing(opacity, { toValue: 0, duration, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    animation.start();
    return () => { animation.stop(); opacity.setValue(0); };
  }, [duration, opacity, pulseKey, reduced]);
  return opacity;
}

export function useGrowingNumber(value: number, reduced: boolean) {
  const [shown, setShown] = useState(value);
  const last = useRef(value);
  useEffect(() => {
    const from = last.current;
    last.current = value;
    if (reduced || value <= from) { setShown(value); return; }
    const start = Date.now();
    const timer = setInterval(() => {
      const progress = Math.min(1, (Date.now() - start) / 480);
      setShown(from + (value - from) * (1 - (1 - progress) ** 3));
      if (progress === 1) clearInterval(timer);
    }, 32);
    return () => clearInterval(timer);
  }, [reduced, value]);
  return shown;
}
