import { createHash } from "node:crypto";
import type { RequestRecord } from "../shared/contracts.ts";

export type RootMap = Record<string, string[]>;
export type Session = { provider: string; sessionId: string; transcriptPath?: string; dbPath?: string };
export type LocalRecord = RequestRecord & { cwd?: string; project?: string; sessionId?: string };

// Keep provider log identifiers and paths on the daemon.
export function requestForPanel(record: LocalRecord): RequestRecord {
  const { id, provider, completedAt, model, durationMs, firstTokenMs, generationMs, tokensPerSecond,
    cacheHitRate, isEstimatedSpeed, outputTokens, isSubagent, dataSource } = record;
  return {
    id: createHash("sha256").update(JSON.stringify([provider, record.sessionId ?? "", id])).digest("hex").slice(0, 24),
    provider, completedAt,
    ...(model != null && { model: model.slice(0, 512) }),
    ...(durationMs != null && { durationMs }),
    ...(firstTokenMs != null && { firstTokenMs }),
    ...(generationMs != null && { generationMs }),
    ...(tokensPerSecond != null && { tokensPerSecond }),
    ...(cacheHitRate != null && { cacheHitRate }),
    ...(isEstimatedSpeed != null && { isEstimatedSpeed }),
    ...(outputTokens != null && { outputTokens }),
    ...(isSubagent != null && { isSubagent }),
    ...(dataSource != null && { dataSource }),
  };
}
