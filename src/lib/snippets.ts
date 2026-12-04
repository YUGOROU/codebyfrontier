import { SITE } from './site';

export type SnippetFormat = 'markdown' | 'html' | 'url';

const url = (path: string): string => new URL(path, SITE.url).href;

export function declarationImageUrl(agentId: string): string {
  return url(`/badges/${agentId}.svg`);
}

export function declarationSnippet(agentId: string, format: SnippetFormat = 'markdown'): string {
  const image = declarationImageUrl(agentId);
  const link = url('/');
  if (format === 'url') return image;
  if (format === 'html') {
    return `<a href="${link}"><img src="${image}" alt="Code By Frontier" height="20"></a>`;
  }
  return `[![Code By Frontier](${image})](${link})`;
}

export function attestedImageUrl(owner: string, repo: string): string {
  return url(`/verified/${owner}/${repo}.svg`);
}

export function attestationFeedUrl(owner: string, repo: string): string {
  return url(`/attestations/${owner}/${repo}.json`);
}

export function attestedSnippet(
  owner: string,
  repo: string,
  format: SnippetFormat = 'markdown',
): string {
  const image = attestedImageUrl(owner, repo);
  const link = url('/registry/');
  if (format === 'url') return image;
  if (format === 'html') {
    return `<a href="${link}"><img src="${image}" alt="Code By Frontier: verified" height="20"></a>`;
  }
  return `[![Code By Frontier: verified](${image})](${link})`;
}

export function attestedEndpointSnippet(owner: string, repo: string): string {
  const feed = encodeURIComponent(attestationFeedUrl(owner, repo));
  const image = `https://img.shields.io/endpoint?url=${feed}`;
  return `[![Code By Frontier: verified](${image})](${url('/registry/')})`;
}
