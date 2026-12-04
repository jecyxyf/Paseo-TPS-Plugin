import type { PluginHandlerContext } from "@getpaseo/plugin/server";
import { isSessionHarness } from "./orca/harnesses.mjs";
import type { Session } from "./records.ts";

type AgentHandle = ReturnType<PluginHandlerContext["paseo"]["agents"]["ref"]>;
type AgentSnapshot = NonNullable<Awaited<ReturnType<AgentHandle["refresh"]>>>["agent"];
type Workspace = { name: string | null; directory: string | null; sessions: Session[] };
const empty: Workspace = { name: null, directory: null, sessions: [] };

export function sessionFromAgent(agent: Pick<AgentSnapshot, "workspaceId" | "provider" | "persistence" | "runtimeInfo">, workspaceId: string): Session | null {
  if (agent.workspaceId !== workspaceId) return null;
  const { persistence, runtimeInfo } = agent;
  const provider = (persistence?.provider || runtimeInfo?.provider || agent.provider).replace(/^agy$/, "antigravity");
  if (!isSessionHarness(provider)) return null;
  const sessionId = persistence?.nativeHandle || runtimeInfo?.sessionId || persistence?.sessionId;
  if (!sessionId || sessionId.length > 512) return null;
  const metadata = { ...persistence?.metadata, ...runtimeInfo?.extra };
  const transcriptPath = typeof metadata.transcriptPath === "string" ? metadata.transcriptPath : undefined;
  const dbPath = typeof metadata.dbPath === "string" ? metadata.dbPath : undefined;
  return { provider, sessionId, transcriptPath, dbPath };
}

export function createWorkspaceLookup() {
  const cache = new Map<string, { expires: number; work: Promise<Workspace> }>();
  return function readWorkspace(context: PluginHandlerContext, workspaceId: string, agentIds: string[], refresh: boolean) {
    const key = JSON.stringify([workspaceId, [...agentIds].sort()]);
    const cached = cache.get(key);
    if (!refresh && cached && cached.expires > Date.now()) return cached.work;

    const work = (async () => {
      const workspace = await context.paseo.workspaces.ref(workspaceId).refresh();
      if (!workspace) return empty;
      const results = await Promise.allSettled([...new Set(agentIds)].map((id) => context.paseo.agents.ref(id).refresh()));
      const sessions = results.flatMap((result) => {
        const session = result.status === "fulfilled" && result.value ? sessionFromAgent(result.value.agent, workspaceId) : null;
        return session ? [session] : [];
      });
      return { name: workspace.title || workspace.name, directory: workspace.workspaceDirectory || workspace.projectRootPath, sessions };
    })().catch((error) => {
      cache.delete(key);
      throw error;
    });
    cache.set(key, { expires: Date.now() + 4000, work });
    const oldest = cache.keys().next().value;
    if (cache.size > 16 && oldest !== undefined) cache.delete(oldest);
    return work;
  };
}
