import type { APIRoute } from 'astro';
import { getAgent } from '../../../data/agents';
import { publishedAttestations } from '../../../data/registry';
import { endpointPayload } from '../../../lib/badge';

export function getStaticPaths() {
  return publishedAttestations().map((entry) => ({
    params: { owner: entry.owner, repo: entry.repo },
  }));
}

export const GET: APIRoute = ({ params }) => {
  const entry = publishedAttestations().find(
    (a) => a.owner === params.owner && a.repo === params.repo,
  );
  if (!entry) return new Response('{"error":"not_found"}', { status: 404 });

  const agent = getAgent(entry.agentId);
  const body = {
    ...endpointPayload(agent?.name ?? entry.agentId),
    // shields.io は未知のフィールドを無視する。検証の内訳はここに残す。
    attestation: {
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
    },
  };

  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
};
