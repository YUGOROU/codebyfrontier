import policy from '../data/policy.json';

export const SITE = {
  name: 'Code By Frontier',
  short: 'CBF',
  url: 'https://codebyfrontier.yugoito.dev',
  repo: 'https://github.com/YUGOROU/codebyfrontier',
  description:
    'フロンティアのコーディングエージェントで書かれたリポジトリに貼れるバッジと、その主張を検証するための小さなレジストリ。',
  established: '2026',
} as const;

export const PATHS = {
  home: '/',
  agents: '/agents/',
  spec: '/spec/',
  registry: '/registry/',
  brand: '/brand/',
} as const;

/** 検証済みバッジの有効期間（日）。scripts/verify-registry.mjs も同じ値を使う。 */
export const ATTESTATION_TTL_DAYS: number = policy.ttlDays;

/** 検証時に要求する trailer 付きコミット比率の下限。 */
export const TRAILER_RATIO_FLOOR: number = policy.trailerRatioFloor;

export function absolute(path: string): string {
  return new URL(path, SITE.url).href;
}
