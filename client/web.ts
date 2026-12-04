import { Platform } from "react-native";

type ImageFile = { name: string; type: string; size: number; arrayBuffer(): Promise<ArrayBuffer> };
type FileInput = {
  type: string;
  accept: string;
  files: readonly ImageFile[] | null;
  addEventListener(name: "change" | "cancel", listener: () => void): void;
  click(): void;
};
declare const document: { createElement(tag: "input"): FileInput };
declare const window: { localStorage: { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }; btoa(value: string): string };

const key = "paseo:tps-plugin:background";
const formats: Record<string, string> = { svg: "image/svg+xml", jpg: "image/jpeg", jpeg: "image/jpeg",
  png: "image/png", webp: "image/webp", gif: "image/gif" };

export const canPickBackground = Platform.OS === "web";

export function readBackground() {
  if (!canPickBackground) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function storeBackground(uri: string | null) {
  if (!canPickBackground) return;
  if (uri) window.localStorage.setItem(key, uri);
  else window.localStorage.removeItem(key);
}

export async function pickBackground(): Promise<string | null> {
  if (!canPickBackground) return null;
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".svg,.jpg,.jpeg,.png,.webp,.gif";
  const file = await new Promise<ImageFile | null>((resolve) => {
    input.addEventListener("change", () => resolve(input.files?.[0] ?? null));
    input.addEventListener("cancel", () => resolve(null));
    input.click();
  });
  if (!file) return null;
  const mime = formats[file.name.split(".").pop()?.toLowerCase() ?? ""];
  if (!mime || (file.type && file.type !== mime)) throw new Error("settings-bg-error-type");
  if (file.size > 2 * 1024 * 1024) throw new Error("settings-bg-error-size");
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return `data:${mime};base64,${window.btoa(binary)}`;
}

export function watchZoom(element: unknown, zoom: (delta: number) => void) {
  if (!canPickBackground || !element) return;
  type Wheel = { deltaY: number; preventDefault(): void };
  const target = element as { addEventListener?(name: string, fn: (event: Wheel) => void, options: { passive: boolean }): void;
    removeEventListener?(name: string, fn: (event: Wheel) => void): void };
  const onWheel = (event: Wheel) => { event.preventDefault(); zoom(event.deltaY > 0 ? -0.1 : 0.1); };
  target.addEventListener?.("wheel", onWheel, { passive: false });
  return () => target.removeEventListener?.("wheel", onWheel);
}
