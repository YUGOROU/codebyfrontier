# コントリビュート

## 開発環境

Node.js 22.23.4 以上が必要です（Astro 7 の要件）。`.nvmrc` は 24 です。

```bash
npm ci
npm run dev
```

Pull Request を出す前に、CI と同じ検査を通してください。

```bash
npm run format:check
npm run lint
npm run verify:registry
npm run check
npm run build
```

## エージェントを追加する

`src/data/agents.json` に 1 エントリを追加します。

```json
{
  "id": "example-agent",
  "name": "Example Agent",
  "vendor": "Example Inc.",
  "harness": "CLI",
  "note": "1 行の説明。"
}
```

- `id` は小文字のケバブケース。バッジの URL（`/badges/<id>.svg`）と trailer の `agent=` に使います。
- 自律的にリポジトリを編集できるコーディングエージェントであること。
- 研究プレビューや派生フォークは、提供元が分かるように書くこと。
- 既存のエントリと名前・id が衝突しないこと。

追加すると、バッジ画像・Markdown・レジストリの検証対象が同時に増えます。

## レジストリに登録する

対象コミットに trailer が入っていることを確認してから、`src/data/registry.json` に 1 エントリを追加します。

```json
{
  "owner": "OWNER",
  "repo": "REPO",
  "agentId": "claude-code",
  "model": "claude-opus-4-5",
  "harness": "cli",
  "commit": "40 桁の SHA",
  "trailerRatio": 0.96,
  "verifiedAt": "2026-12-04",
  "expiresAt": "2027-12-04",
  "evidence": "https://github.com/OWNER/REPO/commit/…"
}
```

条件は次のとおりです。

- `agentId` が `src/data/agents.json` にあること。
- `commit` が 40 桁の小文字 16 進であること（公開前は `PENDING`）。
- `trailerRatio` が `src/data/policy.json` の下限（0.9）以上であること。
- `expiresAt` が `verifiedAt` + `policy.json` の `ttlDays`（365 日）と一致すること。
- `owner` と `repo` の組が重複しないこと。1 リポジトリ 1 エントリです。

これらは `npm run verify:registry` が検査します。証跡の中身はレビューで確認します。

### trailer

コミットメッセージの最終段落に 1 行置きます。

```
Code-By-Frontier: agent=claude-code; model=claude-opus-4-5; harness=cli
```

`agent` は許可リストの id、`model` と `harness` は空でなければ自由記述です。詳細は[仕様の 5 節](https://codebyfrontier.yugoito.dev/spec/#trailer)にあります。

## サイトを変更する

- 依存は最小限に。外部フォント、解析タグ、CDN は追加しません。
- 本番の CSP は `style-src 'self'` です。インラインの `style` 属性ではなく、`global.css` のクラスを使ってください。
- ロゴやアイコンを変えた場合は `npm run assets` を実行し、生成物もコミットしてください。
- 文言は日本語で、断定を避けます。保証しないことを増やす変更は歓迎します。

## Pull Request

- 1 つの変更に 1 つの目的。レジストリの追加とサイトの改修は分けてください。
- レジストリと許可リストは [`CODEOWNERS`](.github/CODEOWNERS) のレビューが必要です。
- 迷った点は PR の本文に書いてください。判断の記録として残します。
