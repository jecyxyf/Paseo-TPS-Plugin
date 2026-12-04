import type { LocalRecord, Session } from "../records.ts";

export interface UsageDatabase {
  deviceGuid: string;
  calendar: { timeZone: string; dayAgo(at: number, days: number): string };
  setting(key: string, fallback: number): number;
  sourceStamp(key: string): string | undefined;
  setTimeZone(timeZone?: string): boolean;
  commitSource(key: string, stamp: string | null, records: LocalRecord[], at: number): void;
  finishScan(at: number): void;
  channelDetails(cwd: string | null, sessions: Session[]): LocalRecord[];
  close(): void;
}
export function openTokensManagerDb(root: string, options?: { timeZone?: string }): UsageDatabase;
