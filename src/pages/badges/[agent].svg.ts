import type { APIRoute } from 'astro';
import { AGENTS } from '../../data/agents';
import { renderBadge } from '../../lib/badge';

export function getStaticPaths() {
  return AGENTS.map((agent) => ({ params: { agent: agent.id } }));
}

export const GET: APIRoute = ({ params }) => {
  const agent = AGENTS.find((a) => a.id === params.agent);
  if (!agent) return new Response('Not found', { status: 404 });

  return new Response(renderBadge({ message: agent.name }), {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
