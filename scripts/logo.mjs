/**
 * ロゴの形状と、配布用 SVG の生成。
 * 座標系は 64×64。マークの形を変えるときはここだけを直す。
 *
 * 形状の根拠: 鞄（ブリーフケース）を面で構成し、16px でも留め具が残るようにしている。
 * 線幅に頼らず、タイル色との差で縫い目と留め具を抜く。
 */

export const INK = '#0a0a0a';
export const PAPER = '#fdfdfb';
export const PAPER_2 = '#f6f5f0';
export const RULE = '#e3e2db';
export const LEATHER = '#6b4a32';

const TILE_RADIUS = 14;
const HANDLE = 'M25.5 25v-4.6a4.4 4.4 0 0 1 4.4-4.4h4.2a4.4 4.4 0 0 1 4.4 4.4V25';
const HANDLE_WIDTH = 3.3;
const BODY = { x: 11, y: 24, w: 42, h: 25.5, r: 4.5 };
const SEAM = { y: 32.3, h: 1.8 };
const BUCKLE = { x: 26.6, y: 29.6, w: 10.8, h: 11, r: 2 };
const HOLE = { x: 29.2, y: 32.2, w: 5.6, h: 5.8, r: 0.8 };

const MONO_STACK = "'SF Mono', Menlo, Consolas, 'DejaVu Sans Mono', 'Liberation Mono', monospace";
const JP_STACK = "'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', sans-serif";

const WORDMARK = 'CODE BY FRONTIER';
/** 等幅 26px の 1 文字あたりの送り（0.6em）。textLength を固定して崩れを防ぐ。 */
const WORDMARK_LENGTH = 250;

function body(tile, glyph) {
  return [
    `<path d="${HANDLE}" fill="none" stroke="${glyph}" stroke-width="${HANDLE_WIDTH}" stroke-linecap="round"/>`,
    `<rect x="${BODY.x}" y="${BODY.y}" width="${BODY.w}" height="${BODY.h}" rx="${BODY.r}" fill="${glyph}"/>`,
    `<rect x="${BODY.x}" y="${SEAM.y}" width="${BODY.w}" height="${SEAM.h}" fill="${tile}"/>`,
    `<rect x="${BUCKLE.x}" y="${BUCKLE.y}" width="${BUCKLE.w}" height="${BUCKLE.h}" rx="${BUCKLE.r}" fill="${tile}"/>`,
    `<rect x="${HOLE.x}" y="${HOLE.y}" width="${HOLE.w}" height="${HOLE.h}" rx="${HOLE.r}" fill="${glyph}"/>`,
  ].join('');
}

/** タイル付きのマーク。radius を 0 にすると角丸なし（iOS のアイコン用）。 */
export function markSvg({ tile = INK, glyph = PAPER, size = 64, radius = TILE_RADIUS } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="Code By Frontier">
<rect width="64" height="64" ${radius > 0 ? `rx="${radius}" ` : ''}fill="${tile}"/>
${body(tile, glyph)}
</svg>`;
}

/**
 * 単色・背景透過のマーク。
 * 縫い目と留め具は「透明な抜き」なので、マスクで穴を空ける。
 */
export function markMonoSvg({ color = INK, size = 64 } = {}) {
  const mask = [
    `<rect width="64" height="64" fill="#000"/>`,
    `<path d="${HANDLE}" fill="none" stroke="#fff" stroke-width="${HANDLE_WIDTH}" stroke-linecap="round"/>`,
    `<rect x="${BODY.x}" y="${BODY.y}" width="${BODY.w}" height="${BODY.h}" rx="${BODY.r}" fill="#fff"/>`,
    `<rect x="${BODY.x}" y="${SEAM.y}" width="${BODY.w}" height="${SEAM.h}" fill="#000"/>`,
    `<rect x="${BUCKLE.x}" y="${BUCKLE.y}" width="${BUCKLE.w}" height="${BUCKLE.h}" rx="${BUCKLE.r}" fill="#000"/>`,
    `<rect x="${HOLE.x}" y="${HOLE.y}" width="${HOLE.w}" height="${HOLE.h}" rx="${HOLE.r}" fill="#fff"/>`,
  ].join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="Code By Frontier">
<mask id="cbf-mono-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
${mask}
</mask>
<rect width="64" height="64" fill="${color}" mask="url(#cbf-mono-mask)"/>
</svg>`;
}

/** favicon。タブバーの明暗に合わせて反転する。 */
export function faviconSvg({ size = 64 } = {}) {
  const layer = (cls, tile, glyph) =>
    `<g class="${cls}"><rect width="64" height="64" rx="${TILE_RADIUS}" fill="${tile}"/>${body(tile, glyph)}</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="Code By Frontier">
<style>
.cbf-light{display:inline}
.cbf-dark{display:none}
@media (prefers-color-scheme:dark){.cbf-light{display:none}.cbf-dark{display:inline}}
</style>
${layer('cbf-light', INK, PAPER)}
${layer('cbf-dark', PAPER, INK)}
</svg>`;
}

/** マークとワードマークの横組み。352 × 96。 */
export function lockupSvg({ tile = INK, glyph = PAPER, ink = INK } = {}) {
  const width = 352;
  const height = 96;
  const tileSize = 64;
  const tileX = 8;
  const tileY = 16;
  const gap = 18;
  const textX = tileX + tileSize + gap;
  const baseline = 57.6;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Code By Frontier">
<g transform="translate(${tileX},${tileY})">
<rect width="64" height="64" rx="${TILE_RADIUS}" fill="${tile}"/>
${body(tile, glyph)}
</g>
<text x="${textX}" y="${baseline}" fill="${ink}" font-family="${MONO_STACK}" font-size="26" textLength="${WORDMARK_LENGTH}" lengthAdjust="spacingAndGlyphs">${WORDMARK}</text>
</svg>`;
}

/** OGP カード。1200 × 630。 */
export function ogImageSvg() {
  const width = 1200;
  const height = 630;
  const center = width / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<rect width="${width}" height="${height}" fill="${PAPER}"/>
<rect x="40" y="40" width="${width - 80}" height="${height - 80}" fill="none" stroke="${RULE}"/>

<g transform="translate(${center - 48},128)">
<rect width="96" height="96" rx="21" fill="${INK}"/>
${body(INK, PAPER)}
</g>

<text x="${center}" y="316" text-anchor="middle" fill="${INK}" font-family="${MONO_STACK}" font-size="40" textLength="384" lengthAdjust="spacingAndGlyphs">${WORDMARK}</text>

<text x="${center}" y="392" text-anchor="middle" fill="${INK}" font-family="${JP_STACK}" font-size="32">フロンティアのエージェントで書かれたことを、示す。</text>

<text x="${center}" y="452" text-anchor="middle" fill="${LEATHER}" font-family="${MONO_STACK}" font-size="17" letter-spacing="3.4">BADGES FOR AGENT-CODED REPOSITORIES</text>

<rect x="120" y="516" width="${width - 240}" height="1" fill="${RULE}"/>
<text x="120" y="566" fill="#6f6d64" font-family="${MONO_STACK}" font-size="17">codebyfrontier.yugoito.dev</text>
<text x="${width - 120}" y="566" text-anchor="end" fill="#6f6d64" font-family="${MONO_STACK}" font-size="17">MIT</text>
</svg>`;
}
