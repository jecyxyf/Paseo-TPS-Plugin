import type { LocalRecord, RootMap, Session } from "../records.ts";

type Source = { key: string; stamp: string | null; records: LocalRecord[] };
export class HarnessParser {
  readSince(cutoff: number, options: {
    signal: AbortSignal;
    roots: RootMap;
    needsRead: (source: { key: string; stamp: string }) => boolean;
    progress: (progress: { done: number; total: number }) => void;
  }): AsyncIterable<Source>;
}
export function enrichChannelRecords(records: LocalRecord[], sessions: Session[]): Promise<LocalRecord[]>;
