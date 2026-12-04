/**
 * 配布用アセットの生成。成果物はコミットする（ビルド時に再生成はしない）。
 *
 *   npm run assets
 *
 * favicon とロゴ SVG はテキストなので差分が読める。PNG は resvg で
 * ラスタライズするため、生成した環境のフォントに依存する点に注意。
 */
import { mkdirSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

import { markSvg, markMonoSvg, lockupSvg, faviconSvg, ogImageSvg } from './logo.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public');

const written = [];

function write(relPath, contents) {
  const target = join(out, relPath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, contents);
  written.push(relPath);
}

function png(svg, width) {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: {
      loadSystemFonts: true,
      defaultFontFamily: 'Hiragino Sans',
      sansSerifFamily: 'Hiragino Sans',
      monospaceFamily: 'Menlo',
    },
  });
  return resvg.render().asPng();
}

// --- SVG -------------------------------------------------------------------

write('favicon.svg', faviconSvg());
write('logo/mark.svg', markSvg());
write('logo/mark-mono.svg', markMonoSvg());
write('logo/lockup.svg', lockupSvg());

// --- PNG -------------------------------------------------------------------

write('icon-192.png', png(markSvg({ size: 192 }), 192));
write('icon-512.png', png(markSvg({ size: 512 }), 512));
// iOS は自前で角を丸めるため、角丸なしの正方形を渡す。
write('apple-touch-icon.png', png(markSvg({ size: 180, radius: 0 }), 180));
write('logo/lockup.png', png(lockupSvg(), 704));
write('ogp.png', png(ogImageSvg(), 1200));

// --- 報告 -------------------------------------------------------------------

const rows = written.map((relPath) => {
  const bytes = statSync(join(out, relPath)).size;
  return `${relative(root, join(out, relPath)).padEnd(28)} ${String(bytes).padStart(7)} B`;
});

console.log(`generated ${written.length} files`);
console.log(rows.join('\n'));
