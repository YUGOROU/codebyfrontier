import entries from './agents.json';

export interface Agent {
  /** URL・バッジのスラッグ。レジストリの agentId と一致させる。 */
  id: string;
  name: string;
  vendor: string;
  /** 代表的な実行形態。断定ではなく例示として書く。 */
  harness: string;
  note: string;
}

/**
 * バッジを発行できるエージェントの許可リスト。
 * ここに無い agentId を持つ attestation は検証でもビルドでも弾く。
 * 実体は agents.json。CI（scripts/verify-registry.mjs）も同じファイルを読む。
 */
export const AGENTS: Agent[] = entries;

export const AGENT_IDS: ReadonlySet<string> = new Set(AGENTS.map((a) => a.id));

export function getAgent(id: string): Agent | undefined {
  return AGENTS.find((a) => a.id === id);
}
