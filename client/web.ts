import { Platform } from "react-native";
import { defaultDisplay, type Appearance } from "../shared/contracts.ts";
import { markup } from "./orca/markup.ts";
import { mount, type OrcaBridge, type ThemeStorage } from "./orca/runtime.mjs";

type ImageFile = { name: string; type: string; size: number; arrayBuffer(): Promise<ArrayBuffer> };
type FileInput = {
  type: string;
  accept: string;
  files: readonly ImageFile[] | null;
  addEventListener(name: "change" | "cancel", listener: () => void): void;
  click(): void;
};
type FrameDocument = { documentElement: { classList: { add(name: string): void } } };
type Frame = {
  title: string;
  clientWidth: number;
  clientHeight: number;
  srcdoc: string;
  style: { cssText: string };
  contentWindow: unknown;
  contentDocument: FrameDocument | null;
  onload: (() => void) | null;
  setAttribute(name: string, value: string): void;
  remove(): void;
};
declare const document: {
  createElement(tag: "input"): FileInput;
  createElement(tag: "iframe"): Frame;
};
declare const window: { localStorage: ThemeStorage; btoa(value: string): string };

const key = "paseo:tps-plugin:background";
const formats: Record<string, string> = { svg: "image/svg+xml", jpg: "image/jpeg", jpeg: "image/jpeg",
  png: "image/png", webp: "image/webp", gif: "image/gif" };

export const canPickBackground = Platform.OS === "web";

export type ColorScheme = "light" | "dark";

export function mountOrcaPanel(element: unknown, bridge: OrcaBridge, getScheme: () => ColorScheme,
  appearance: Appearance | undefined, onFailure: () => void) {
  if (!canPickBackground || !element) return onFailure();
  const parent = element as { appendChild(node: Frame): void };
  const frame = document.createElement("iframe");
  frame.title = "TPS Plugin";
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.style.cssText = "display:block;width:100%;height:100%;border:0";
  frame.srcdoc = markup;
  let stop: (() => void) | undefined;
  frame.onload = () => {
    try {
      const frameDocument = frame.contentDocument;
      if (!frameDocument || !frame.contentWindow) throw new Error("TPS panel document is unavailable");
      frameDocument.documentElement.classList.add(getScheme());
      stop = mount(frame.contentWindow, frameDocument, bridge, panelStorage(appearance, frame));
    } catch (error) {
      console.warn("TPS panel could not start", error);
      onFailure();
    }
  };
  parent.appendChild(frame);
  return () => {
    frame.onload = null;
    stop?.();
    frame.remove();
  };
}

const storagePrefix = "paseo:tps-plugin:orca:";
function panelStorage(appearance: Appearance | undefined, frame: Frame): ThemeStorage {
  const storage: ThemeStorage = {
    getItem: (name) => window.localStorage.getItem(storagePrefix + name),
    setItem: (name, value) => window.localStorage.setItem(storagePrefix + name, value),
    removeItem: (name) => window.localStorage.removeItem(storagePrefix + name),
  };
  try {
    if (appearance && storage.getItem("migrated") === null) {
      const defaults = defaultDisplay.appearance;
      const background = readBackground();
      const previous = {
        "tps:panel-color-unselected": appearance.text,
        "tps:panel-color-selected": appearance.accent,
        "tps:panel-color-icon": appearance.icon,
        "tps:panel-card-color": appearance.card,
        "tps:panel-card-opacity": appearance.opacity !== defaults.opacity ? Math.round(appearance.opacity * 100) : null,
        "tps:panel-star-ratio": appearance.twinkle !== defaults.twinkle ? Math.round(appearance.twinkle * 100) : null,
        "tps:panel-star-speed": appearance.twinkleSpeed !== defaults.twinkleSpeed ? appearance.twinkleSpeed : null,
        "tps:panel-harness-interval": appearance.iconInterval !== defaults.iconInterval ? appearance.iconInterval : null,
        "tps:panel-bg-image": background,
        "tps:panel-bg-transform": background ? JSON.stringify({ scale: appearance.zoom * 100,
          x: 100 * appearance.backgroundX / (Math.max(1, frame.clientWidth) * appearance.zoom),
          y: 100 * appearance.backgroundY / (Math.max(1, frame.clientHeight) * appearance.zoom),
          baked: false }) : null,
      };
      for (const [name, value] of Object.entries(previous)) {
        if (value !== null && storage.getItem(name) === null) storage.setItem(name, String(value));
      }
      storage.setItem("migrated", "1");
    }
  } catch {
    // The panel can still display data in a browser with storage disabled.
  }
  return storage;
}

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
