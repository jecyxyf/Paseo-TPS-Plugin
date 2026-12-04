import { defineRpc, defineSettings } from "@getpaseo/plugin";
import { z } from "zod";

export const pages = ["current-data", "personal-stats", "leaderboard"] as const;
export const windows = ["today", "week", "month", "past365"] as const;
export const languages = ["en", "zh-CN", "de", "ja", "hi", "fr", "ru", "it", "pt-BR", "es", "ko", "id", "zh-TW", "ar", "bn", "ur", "pt-PT"] as const;

const count = z.number().nonnegative();
const label = z.string().max(512);
export const requestRecord = z.object({
  id: label,
  provider: label,
  model: label.nullable().optional(),
  completedAt: count,
  outputTokens: count.optional().nullable(),
  durationMs: count.optional().nullable(),
  firstTokenMs: count.optional().nullable(),
  generationMs: count.optional().nullable(),
  tokensPerSecond: count.optional().nullable(),
  cacheHitRate: count.max(1).optional().nullable(),
  isEstimatedSpeed: z.boolean().optional(),
  isSubagent: z.boolean().optional(),
  dataSource: label.optional(),
});

const progress = z.object({ done: count, total: count });
const counts = z.object({ requests: count, freshInput: count, output: count, cacheRead: count, cacheWrite: count, tokens: count });
const speed = z.object({ tokensPerSecond: count, estimated: z.boolean() });
const usageWindow = counts.extend({
  cacheHitRate: count,
  rows: z.array(counts.extend({ provider: label, model: label })),
  speeds: z.array(speed.extend({ model: label, samples: count, providers: z.array(label) })),
  hiddenRows: count,
  speedHidden: count,
  speedSparse: count,
  maxSpeed: speed.nullable().optional(),
});
const usageWindows = z.object({ today: usageWindow, week: usageWindow, month: usageWindow, past365: usageWindow });
export const usageSummary = z.object({
  timeZone: label,
  updatedAt: count,
  windows: usageWindows,
  hourly: z.object({ cutoffAt: count, windows: usageWindows }),
  daily: z.array(z.object({ day: label, tokens: count, requests: count })).max(365),
});

const scanState = { progress, scanning: z.boolean(), failed: z.boolean() };
export const currentRpc = defineRpc({
  name: "current",
  input: z.object({ workspaceId: label, agentIds: z.array(label).max(100), refresh: z.boolean().optional() }),
  output: z.object({
    ...scanState,
    workspace: z.string().nullable(),
    updatedAt: count.nullable(),
    records: z.array(requestRecord).max(100),
  }),
});

export const usageRpc = defineRpc({
  name: "usage",
  input: z.object({ refresh: z.boolean().optional() }),
  output: z.object({ ...scanState, summary: usageSummary.nullable() }),
});

const timeZone = z.string().trim().max(100).refine((zone) => {
  if (!zone) return true;
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
});

export const collectionSettings = defineSettings({
  id: "collection",
  scope: "host",
  version: 1,
  schema: z.object({ timeZone: timeZone.default("") }),
});

const color = z.string().regex(/^#[\da-f]{6}$/i).nullable().default(null);
export const appearance = z.object({
  text: color,
  accent: color,
  icon: color,
  card: color,
  opacity: z.number().min(0).max(1).default(0.92),
  twinkle: z.number().min(0).max(1).default(0.35),
  twinkleSpeed: z.number().min(0).max(2).default(1),
  iconInterval: z.number().min(0).max(10).default(5),
  zoom: z.number().min(0.25).max(8).default(1),
  backgroundX: z.number().min(-4000).max(4000).default(0),
  backgroundY: z.number().min(-4000).max(4000).default(0),
});

export const displaySettings = defineSettings({
  id: "display",
  scope: "device",
  version: 1,
  schema: z.object({
    language: z.enum(languages).nullable().default(null),
    page: z.enum(pages).default("current-data"),
    appearance: appearance.default(() => appearance.parse({})),
  }),
});

export const defaultDisplay = displaySettings.schema.parse({});
export type Display = z.output<typeof displaySettings.schema>;
export type Appearance = z.output<typeof appearance>;
export type Language = typeof languages[number];
export type Page = typeof pages[number];
export type Window = typeof windows[number];
export type RequestRecord = z.output<typeof requestRecord>;
export type UsageSummary = z.output<typeof usageSummary>;
export type UsageWindow = z.output<typeof usageWindow>;
