import type { APIRoute } from 'astro';
import { getAgent } from '../../../data/agents';
import { publishedAttestations } from '../../../data/registry';
import { renderBadge } from '../../../lib/badge';

export function getStaticPaths() {
  return publishedAttestations().map((entry) => ({
    params: { owner: entry.owner, repo: entry.repo },
  }));
}

export const GET: APIRoute = ({ params }) => {
  const entry = publishedAttestations().find(
    (a) => a.owner === params.owner && a.repo === params.repo,
  );
  if (!entry) return new Response('Not found', { status: 404 });

  const agent = getAgent(entry.agentId);
  const svg = renderBadge({ message: agent?.name ?? entry.agentId, tone: 'attested' });

  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
};
