import entries from './registry.json';
import { AGENT_IDS } from './agents';
import { TRAILER_RATIO_FLOOR } from '../lib/site';

export interface Attestation {
  /** リポジトリの owner（GitHub のログイン名。大文字小文字は表示にも使う）。 */
  owner: string;
  /** リポジトリ名。 */
  repo: string;
  /** agents.json の id。許可リストに無い値は無効。 */
  agentId: string;
  /** 使用したモデル名。自己申告でよいが、空にはしない。 */
  model: string;
  /** 実行形態（CLI 名など）。 */
  harness: string;
  /** 検証の対象にしたコミット（40 桁の SHA）。公開前は PENDING。 */
  commit: string;
  /** trailer 付きコミットの比率（0–1）。 */
  trailerRatio: number;
  /** 検証日（YYYY-MM-DD）。 */
  verifiedAt: string;
  /** 有効期限（YYYY-MM-DD）。verifiedAt + 365 日。 */
  expiresAt: string;
  /** 判断材料へのリンク（コミットや PR）。 */
  evidence: string;
}

export type AttestationStatus = 'published' | 'pending' | 'unknown-agent' | 'invalid' | 'expired';

/**
 * 検証済みリポジトリのレジストリ。実体は registry.json。
 * 追加・更新は Pull Request のみ。CI（scripts/verify-registry.mjs）が形式と整合性を検査する。
 */
export const ATTESTATIONS: Attestation[] = entries;

export function getAttestation(owner: string, repo: string): Attestation | undefined {
  return ATTESTATIONS.find(
    (a) =>
      a.owner.toLowerCase() === owner.toLowerCase() && a.repo.toLowerCase() === repo.toLowerCase(),
  );
}

/**
 * 配信可否の判定。バッジと JSON の両方がこれを使うので、
 * 「公開ページには出ているがバッジは 404」のような食い違いは起きない。
 */
export function attestationStatus(entry: Attestation, now: Date = new Date()): AttestationStatus {
  if (!/^[0-9a-f]{40}$/.test(entry.commit)) {
    return entry.commit === 'PENDING' ? 'pending' : 'invalid';
  }
  if (!AGENT_IDS.has(entry.agentId)) return 'unknown-agent';
  if (!Number.isFinite(entry.trailerRatio)) return 'invalid';
  if (entry.trailerRatio < TRAILER_RATIO_FLOOR || entry.trailerRatio > 1) return 'invalid';
  if (entry.expiresAt < now.toISOString().slice(0, 10)) return 'expired';
  return 'published';
}

/** 配信できる状態のものだけ。期限はビルド時刻で判定するため、失効は次のビルドで反映される。 */
export function publishedAttestations(now: Date = new Date()): Attestation[] {
  return ATTESTATIONS.filter((a) => attestationStatus(a, now) === 'published');
}
