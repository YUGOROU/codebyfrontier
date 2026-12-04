import type { APIRoute } from 'astro';
import { publishedAttestations } from '../../data/registry';
import { ATTESTATION_TTL_DAYS, SITE, TRAILER_RATIO_FLOOR } from '../../lib/site';

export const GET: APIRoute = () => {
  const body = {
    schemaVersion: 1,
    site: SITE.url,
    generatedAt: new Date().toISOString(),
    policy: {
      ttlDays: ATTESTATION_TTL_DAYS,
      trailerRatioFloor: TRAILER_RATIO_FLOOR,
      agents: 'https://codebyfrontier.yugoito.dev/agents/',
    },
    attestations: publishedAttestations().map((entry) => ({
      owner: entry.owner,
      repo: entry.repo,
      agent: entry.agentId,
      model: entry.model,
      harness: entry.harness,
      commit: entry.commit,
      trailerRatio: entry.trailerRatio,
      verifiedAt: entry.verifiedAt,
      expiresAt: entry.expiresAt,
      evidence: entry.evidence,
      badge: `${SITE.url}/verified/${entry.owner}/${entry.repo}.svg`,
      feed: `${SITE.url}/attestations/${entry.owner}/${entry.repo}.json`,
    })),
  };

  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
};
