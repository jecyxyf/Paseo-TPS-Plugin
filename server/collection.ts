import { homedir } from "node:os";
import path from "node:path";
import { openTokensManagerDb } from "./orca/database.mjs";
import { HarnessParser, enrichChannelRecords } from "./orca/harness_parser.mjs";
import { normalizeComparePath } from "./orca/harnesses.mjs";
import { makePersonalPacket, mergePersonalPackets, RETENTION_DAYS } from "./orca/personal_stats.mjs";
import { requestForPanel, type RootMap, type Session } from "./records.ts";

export const paseoHome = process.env.PASEO_HOME || path.join(homedir(), ".paseo");
const scanInterval = 2000;

export function createCollection(root = path.join(paseoHome, "plugin-data", "tps-plugin"), clock = Date.now) {
  const db = openTokensManagerDb(root);
  const parser = new HarnessParser();
  const lifetime = new AbortController();
  const roots: RootMap = { opencode: [path.join(paseoHome, "opencode-home", ".local", "share", "opencode", "opencode.db")] };
  let pending: Promise<void> | null = null;
  let progress = { done: 0, total: 0 };
  let failed = false;
  let nextZone: string | undefined;
  let lastScan = db.setting("lastScanAt", 0);
  let revision = 0;
  let summaryStamp = "";
  let summary: ReturnType<typeof mergePersonalPackets> = null;

  function scan() {
    if (pending || lifetime.signal.aborted) return pending;
    pending = (async () => {
      const at = clock();
      try {
        if (nextZone !== undefined) {
          if (db.setTimeZone(nextZone || undefined)) {
            lastScan = 0;
            summary = null;
            summaryStamp = "";
          }
          nextZone = undefined;
        }
        const cutoff = Date.parse(db.calendar.dayAgo(at, RETENTION_DAYS - 1)) - 86_400_000;
        for await (const source of parser.readSince(cutoff, {
          signal: lifetime.signal,
          roots,
          needsRead: ({ key, stamp }) => db.sourceStamp(key) !== stamp,
          progress: (value) => { progress = value; },
        })) {
          db.commitSource(source.key, source.stamp, source.records, at);
          if (source.records.length) {
            lastScan = at;
            revision++;
          }
        }
        db.finishScan(at);
        if (!lastScan) lastScan = at;
        progress = { done: progress.total, total: progress.total };
        failed = false;
      } catch (error) {
        if (!lifetime.signal.aborted) {
          failed = true;
          console.warn("TPS local scan failed", error);
        }
      }
    })().finally(() => { pending = null; });
    return pending;
  }

  function rememberSessions(sessions: Session[]) {
    for (const { provider, transcriptPath, dbPath } of sessions) {
      const file = provider === "opencode" ? dbPath : transcriptPath;
      if (!file || !path.isAbsolute(file) || provider === "hermes") continue;
      const folder = provider === "opencode" ? file : path.resolve(file, provider === "antigravity" ? "../../../.." : "..");
      const entries = roots[provider] ??= [];
      if (!entries.includes(folder) && entries.length < 100) entries.push(folder);
    }
  }

  const state = () => ({ progress, scanning: pending !== null && progress.done < progress.total, failed });
  const timer = setInterval(scan, scanInterval);
  timer.unref();
  return {
    scan,
    setTimeZone(zone: string) {
      nextZone = zone;
      void scan();
    },
    async current(workspace: string | null, directory: string | null, sessions: Session[], refresh = false) {
      rememberSessions(sessions);
      if (refresh) void scan();
      if (!workspace) return { ...state(), workspace: null, updatedAt: null, records: [] };
      const raw = db.channelDetails(normalizeComparePath(directory), sessions);
      const records = await enrichChannelRecords(raw, sessions).catch(() => raw);
      return { ...state(), workspace, updatedAt: lastScan || null, records: records.slice(0, 100).map(requestForPanel) };
    },
    usage(refresh = false) {
      if (refresh) void scan();
      const at = clock();
    const stamp = `${revision}:${Math.floor(at / 60_000)}:${db.calendar.timeZone}`;
      if (summaryStamp !== stamp && lastScan) {
        summary = mergePersonalPackets([makePersonalPacket(db, lastScan)], db.calendar.timeZone, at);
        summaryStamp = stamp;
      }
      return { ...state(), summary };
    },
    async close() {
      clearInterval(timer);
      lifetime.abort();
      await pending;
      db.close();
    },
  };
}
