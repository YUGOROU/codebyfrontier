import { SITE } from './site';

/**
 * shields.io 互換の「flat」バッジを自前で生成する。
 * 幅は textLength で固定するので、閲覧環境のフォントが変わっても崩れない。
 */

export type BadgeTone = 'declaration' | 'attested';

export interface BadgeOptions {
  /** 左側のラベル。既定は "Code By Frontier"。 */
  label?: string;
  /** 右側のメッセージ（エージェント名など）。 */
  message: string;
  tone?: BadgeTone;
}

const HEIGHT = 20;
const RADIUS = 3;
const FONT_SIZE = 11;
/** 等幅 11px の平均送り幅。textLength で固定するための見積もり。 */
const CHAR = 6.6;
const PAD = 10;
const GLYPH = 13;

const COLORS = {
  ink: '#0a0a0a',
  paper: '#fdfdfb',
  sand: '#eae9e3',
  leather: '#6b4a32',
} as const;

const FONT_STACK = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'DejaVu Sans Mono', monospace";

const textWidth = (s: string): number => Math.round(s.length * CHAR);

/**
 * 64×64 座標で描いた鞄（ブリーフケース）のグリフ。
 * fg が本体、bg が縫い目と留め具の穴。
 */
function briefcase(fg: string, bg: string, seamOnly = false): string {
  const handle = `<path d="M25.5 25v-4.6a4.4 4.4 0 0 1 4.4-4.4h4.2a4.4 4.4 0 0 1 4.4 4.4V25" fill="none" stroke="${fg}" stroke-width="3.3" stroke-linecap="round"/>`;
  const body = `<rect x="11" y="24" width="42" height="25.5" rx="4.5" fill="${fg}"/>`;
  const seam = `<rect x="11" y="32.3" width="42" height="1.8" fill="${bg}"/>`;
  if (seamOnly) return handle + body + seam;
  const buckle = `<rect x="26.6" y="29.6" width="10.8" height="11" rx="2" fill="${bg}"/><rect x="29.2" y="32.2" width="5.6" height="5.8" rx="0.8" fill="${fg}"/>`;
  return handle + body + seam + buckle;
}

function checkGlyph(color: string): string {
  return `<path d="M1.6 6.2 4.4 9 9.4 3.2" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function hash(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h).toString(36);
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderBadge({
  label = SITE.name,
  message,
  tone = 'declaration',
}: BadgeOptions): string {
  const attested = tone === 'attested';
  const labelText = textWidth(label);
  const msgText = textWidth(message);

  const glyphW = GLYPH + 6;
  const labelW = PAD + glyphW + labelText + PAD;
  const msgLead = attested ? 8 + 10 + 4 : PAD;
  const msgW = msgLead + msgText + PAD;
  const width = labelW + msgW;

  const msgBg = attested ? COLORS.leather : COLORS.sand;
  const msgFg = attested ? COLORS.paper : COLORS.ink;
  const id = `cbf-${hash(`${label}|${message}|${tone}`)}`;
  const aria = `${label}: ${message}${attested ? ' (verified)' : ''}`;

  const glyph = `<g transform="translate(${PAD},3.5) scale(${GLYPH / 64})">${briefcase(
    COLORS.paper,
    COLORS.ink,
    true,
  )}</g>`;

  const marker = attested
    ? `<g transform="translate(${labelW + 8},4)">${checkGlyph(COLORS.paper)}</g>`
    : '';

  const msgX = labelW + msgLead;

  return `<svg xmlns="http://www.w3.org/2000/svg" class="cbf-badge" width="${width}" height="${HEIGHT}" viewBox="0 0 ${width} ${HEIGHT}" role="img" aria-label="${escapeXml(aria)}">
<title>${escapeXml(aria)}</title>
<defs><clipPath id="${id}"><rect width="${width}" height="${HEIGHT}" rx="${RADIUS}"/></clipPath></defs>
<g clip-path="url(#${id})">
<rect width="${labelW}" height="${HEIGHT}" fill="${COLORS.ink}"/>
<rect x="${labelW}" width="${msgW}" height="${HEIGHT}" fill="${msgBg}"/>
</g>
${glyph}${marker}
<text x="${PAD + glyphW}" y="14.2" fill="${COLORS.paper}" font-family="${FONT_STACK}" font-size="${FONT_SIZE}" textLength="${labelText}" lengthAdjust="spacingAndGlyphs">${escapeXml(label)}</text>
<text x="${msgX}" y="14.2" fill="${msgFg}" font-family="${FONT_STACK}" font-size="${FONT_SIZE}" textLength="${msgText}" lengthAdjust="spacingAndGlyphs">${escapeXml(message)}</text>
</svg>`;
}

/** shields.io の静的バッジ URL（自前 SVG を使えない場所向け）。 */
export function shieldsStaticUrl({ message, tone = 'declaration' }: BadgeOptions): string {
  const params = new URLSearchParams({
    label: SITE.name,
    message,
    color: tone === 'attested' ? '6b4a32' : 'eae9e3',
    labelColor: '0a0a0a',
    style: 'flat',
  });
  return `https://img.shields.io/static/v1?${params.toString()}`;
}

/** shields.io の endpoint バッジ URL（レジストリの JSON を読む）。 */
export function shieldsEndpointUrl(owner: string, repo: string): string {
  const feed = `${SITE.url}/attestations/${owner}/${repo}.json`;
  return `https://img.shields.io/endpoint?url=${encodeURIComponent(feed)}`;
}

/** shields.io endpoint が解釈できる JSON 断片。 */
export function endpointPayload(message: string) {
  return {
    schemaVersion: 1,
    label: SITE.name,
    message,
    color: '6b4a32',
    labelColor: '0a0a0a',
    style: 'flat' as const,
  };
}
