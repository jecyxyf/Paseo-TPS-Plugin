import type { UsageSummary } from "../../shared/contracts.ts";
import type { UsageDatabase } from "./database.mjs";

export const RETENTION_DAYS: number;
export function makePersonalPacket(db: UsageDatabase, at: number): { timeZone: string };
export function mergePersonalPackets(packets: ReturnType<typeof makePersonalPacket>[], zone: string, at: number): UsageSummary | null;
