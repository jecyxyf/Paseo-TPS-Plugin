import { useEffect, useRef, useState } from "react";

export function usePolling<Input, Data>(invoke: (input: Input) => Promise<Data>, makeInput: (refresh: boolean) => Input,
  key: string | null, interval: number) {
  const input = useRef(makeInput);
  input.current = makeInput;
  const call = useRef(invoke);
  call.current = invoke;
  const [serial, setSerial] = useState(0);
  const [result, setResult] = useState<{ key: string; data?: Data; failed?: boolean }>();
  const lastSerial = useRef(0);

  useEffect(() => {
    if (key === null) return;
    let disposed = false;
    let timer: ReturnType<typeof setTimeout>;
    const refresh = lastSerial.current !== serial;
    lastSerial.current = serial;
    async function query(force: boolean) {
      try {
        const data = await call.current(input.current(force));
        if (!disposed) setResult({ key: key!, data });
      } catch {
        if (!disposed) setResult((prior) => ({ key: key!, data: prior?.key === key ? prior.data : undefined, failed: true }));
      }
      if (!disposed && interval) timer = setTimeout(() => { void query(false); }, interval);
    }
    void query(refresh);
    return () => { disposed = true; clearTimeout(timer); };
  }, [interval, key, serial]);

  return { data: key !== null && result?.key === key ? result.data : undefined,
    failed: key !== null && result?.key === key && Boolean(result.failed), refresh: () => setSerial((current) => current + 1) };
}
