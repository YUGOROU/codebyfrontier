/**
 * レジストリと許可リストの静的検査。
 *
 *   npm run verify:registry
 *
 * 形式・許可リスト・重複・期限の整合だけを見る。証跡の中身はレビューで確認する。
 * ネットワークアクセスはしない（CI でも同じ結果になるように）。
 */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
/** 既定はリポジトリのデータ。引数で差し替えられる（検査用）。 */
const dataDir = process.argv[2] ? resolve(process.argv[2]) : join(root, 'src/data');
const readJson = (name) => JSON.parse(readFileSync(join(dataDir, name), 'utf8'));

const policy = readJson('policy.json');
const agents = readJson('agents.json');
const registry = readJson('registry.json');

const errors = [];
const fail = (where, message) => errors.push(`${where}: ${message}`);

const AGENT_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const OWNER = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const REPO = /^[A-Za-z0-9._-]{1,100}$/;
const SHA = /^[0-9a-f]{40}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const HTTPS = /^https:\/\/[^\s]+$/;

const ENTRY_KEYS = [
  'owner',
  'repo',
  'agentId',
  'model',
  'harness',
  'commit',
  'trailerRatio',
  'verifiedAt',
  'expiresAt',
  'evidence',
];

const AGENT_KEYS = ['id', 'name', 'vendor', 'harness', 'note'];

// --- 日付 ------------------------------------------------------------------

function parseDate(value) {
  if (typeof value !== 'string' || !DATE.test(value)) return null;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
    return null;
  }
  return date;
}

const shiftDays = (date, days) => new Date(date.getTime() + days * 86_400_000);
const toIsoDate = (date) => date.toISOString().slice(0, 10);

// --- ポリシー --------------------------------------------------------------

if (!Number.isInteger(policy.ttlDays) || policy.ttlDays <= 0) {
  fail('policy.json', 'ttlDays は正の整数である必要があります');
}
if (
  typeof policy.trailerRatioFloor !== 'number' ||
  policy.trailerRatioFloor < 0 ||
  policy.trailerRatioFloor > 1
) {
  fail('policy.json', 'trailerRatioFloor は 0–1 の数値である必要があります');
}

// --- 許可リスト ------------------------------------------------------------

if (!Array.isArray(agents) || agents.length === 0) {
  fail('agents.json', '空でない配列である必要があります');
}

const allowedIds = new Set();

agents.forEach((agent, index) => {
  const where = `agents.json[${index}]`;

  for (const key of AGENT_KEYS) {
    if (typeof agent[key] !== 'string' || agent[key].trim() === '') {
      fail(where, `${key} は空でない文字列である必要があります`);
    }
  }

  const extra = Object.keys(agent).filter((key) => !AGENT_KEYS.includes(key));
  if (extra.length > 0) fail(where, `未知のフィールド: ${extra.join(', ')}`);

  if (typeof agent.id === 'string') {
    if (!AGENT_ID.test(agent.id)) {
      fail(where, `id "${agent.id}" は小文字のケバブケースにしてください`);
    }
    if (allowedIds.has(agent.id)) {
      fail(where, `id "${agent.id}" が重複しています`);
    }
    allowedIds.add(agent.id);
  }
});

// --- レジストリ ------------------------------------------------------------

if (!Array.isArray(registry)) {
  fail('registry.json', '配列である必要があります');
}

const today = toIsoDate(new Date());
const seen = new Map();

const entries = Array.isArray(registry) ? registry : [];

entries.forEach((entry, index) => {
  const label =
    typeof entry?.owner === 'string' && typeof entry?.repo === 'string'
      ? `${entry.owner}/${entry.repo}`
      : `registry.json[${index}]`;
  const where = `${label} (registry.json[${index}])`;

  const extra = Object.keys(entry ?? {}).filter((key) => !ENTRY_KEYS.includes(key));
  if (extra.length > 0) fail(where, `未知のフィールド: ${extra.join(', ')}（誤字の可能性）`);

  for (const key of ENTRY_KEYS) {
    if (!(key in (entry ?? {}))) fail(where, `${key} がありません`);
  }

  if (typeof entry.owner !== 'string' || !OWNER.test(entry.owner)) {
    fail(where, 'owner は GitHub のログイン名の形式にしてください');
  }
  if (typeof entry.repo !== 'string' || !REPO.test(entry.repo)) {
    fail(where, 'repo は英数字と -_. のみにしてください');
  }
  if (typeof entry.agentId !== 'string' || !allowedIds.has(entry.agentId)) {
    fail(where, `agentId "${entry.agentId}" は許可リストにありません`);
  }
  if (typeof entry.model !== 'string' || entry.model.trim() === '') {
    fail(where, 'model は空にできません');
  }
  if (typeof entry.harness !== 'string' || entry.harness.trim() === '') {
    fail(where, 'harness は空にできません');
  }

  if (entry.commit !== 'PENDING' && (typeof entry.commit !== 'string' || !SHA.test(entry.commit))) {
    fail(where, 'commit は 40 桁の小文字 16 進、または "PENDING" にしてください');
  }

  if (typeof entry.trailerRatio !== 'number' || !Number.isFinite(entry.trailerRatio)) {
    fail(where, 'trailerRatio は数値にしてください');
  } else if (entry.trailerRatio < 0 || entry.trailerRatio > 1) {
    fail(where, 'trailerRatio は 0–1 の範囲にしてください');
  } else if (entry.trailerRatio < policy.trailerRatioFloor) {
    fail(
      where,
      `trailerRatio ${entry.trailerRatio} が下限 ${policy.trailerRatioFloor} を下回っています`,
    );
  }

  const verified = parseDate(entry.verifiedAt);
  if (verified === null) {
    fail(where, 'verifiedAt は実在する YYYY-MM-DD にしてください');
  } else if (entry.verifiedAt > today) {
    fail(where, `verifiedAt ${entry.verifiedAt} が未来の日付です`);
  }

  const expires = parseDate(entry.expiresAt);
  if (expires === null) {
    fail(where, 'expiresAt は実在する YYYY-MM-DD にしてください');
  } else if (verified !== null) {
    const expected = toIsoDate(shiftDays(verified, policy.ttlDays));
    if (entry.expiresAt !== expected) {
      fail(where, `expiresAt は verifiedAt + ${policy.ttlDays} 日の ${expected} にしてください`);
    }
  }

  if (typeof entry.evidence !== 'string' || !HTTPS.test(entry.evidence)) {
    fail(where, 'evidence は https の URL にしてください');
  }

  const key = `${entry.owner}/${entry.repo}`.toLowerCase();
  if (seen.has(key)) {
    fail(where, `同じリポジトリが registry.json[${seen.get(key)}] にも登録されています`);
  } else {
    seen.set(key, index);
  }
});

// --- 結果 ------------------------------------------------------------------

if (errors.length > 0) {
  console.error(`registry check failed (${errors.length})`);
  for (const message of errors) console.error(`  - ${message}`);
  process.exit(1);
}

const pending = entries.filter((entry) => entry.commit === 'PENDING').length;
console.log(
  `registry ok — ${entries.length} entries (${entries.length - pending} published, ${pending} pending), ${allowedIds.size} agents, ttl ${policy.ttlDays}d`,
);
