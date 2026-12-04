# Code By Frontier

[![Code By Frontier: verified](https://codebyfrontier.yugoito.dev/verified/YUGOROU/codebyfrontier.svg)](https://codebyfrontier.yugoito.dev/registry/)

フロンティアのコーディングエージェントで書かれたことを示すバッジと、その主張を検証して公開する小さなレジストリです。

- 公式サイト: <https://codebyfrontier.yugoito.dev>
- 仕様: <https://codebyfrontier.yugoito.dev/spec/>
- レジストリ: <https://codebyfrontier.yugoito.dev/registry/>

## バッジを貼る

README に 1 行足すだけです。`claude-code` を自分のエージェントに置き換えてください。

```markdown
[![Code By Frontier](https://codebyfrontier.yugoito.dev/badges/claude-code.svg)](https://codebyfrontier.yugoito.dev/)
```

対応しているエージェントは `claude-code`、`codex`、`gemini-cli`、`kimi`、`deepseek`、`cursor`、`copilot`、`vibe` の 8 種類です。

これは**宣言**です。誰でも貼れて、審査はありません。内容の責任は貼った人にあります。

## 検証済みバッジ

レジストリに登録され、レビューを経たリポジトリだけが発行できます。宣言バッジと同じ見た目で貼れてしまうと意味が薄れるため、色と記号を変えています。

```markdown
[![Code By Frontier: verified](https://codebyfrontier.yugoito.dev/verified/OWNER/REPO.svg)](https://codebyfrontier.yugoito.dev/registry/)
```

登録の条件は次の 3 つです。

1. コミットメッセージに `Code-By-Frontier: agent=…; model=…; harness=…` trailer が入っている
2. trailer 付きコミットの比率が 90% 以上
3. 証跡（コミット・PR・比較ビュー）をレビューで確認できる

有効期限は検証日から 365 日です。期限を過ぎたバッジと JSON は 404 になります。

## 何を保証しないか

バッジは主張を整理する道具であって、品質の証明ではありません。コードの品質、セキュリティ、保守性、人間が関与していないこと、将来の状態は保証しません。詳細は[仕様の 10 節](https://codebyfrontier.yugoito.dev/spec/#limits)に書いています。

## 開発

Node.js 22.23.4 以上が必要です（Astro 7 の要件）。`.nvmrc` は 24 です。

```bash
npm ci
npm run dev        # http://localhost:4321
```

| コマンド                  | 内容                                     |
| ------------------------- | ---------------------------------------- |
| `npm run build`           | 静的サイトを `dist/` に生成              |
| `npm run check`           | 型検査（`astro check`）                  |
| `npm run lint`            | ESLint                                   |
| `npm run format`          | Prettier                                 |
| `npm run verify:registry` | レジストリの形式・許可リスト・期限の検査 |
| `npm run assets`          | favicon・アイコン・OGP・ロゴの再生成     |

構成は次のとおりです。

```
src/data/        agents.json（許可リスト） / registry.json（登録） / policy.json（TTL・比率下限）
src/lib/         バッジ SVG の生成、スニペット、サイト定数
src/pages/       ページと、バッジ・JSON のエンドポイント
scripts/         アセット生成とレジストリ検査
```

バッジ画像と JSON はビルド時に生成します。`public/` に置くのは、favicon やロゴなど生成済みのアセットだけです。

## 参加する

- レジストリへの登録: [Issue](https://github.com/YUGOROU/codebyfrontier/issues/new?template=registry.yml) で相談してから Pull Request
- エージェントの追加: `src/data/agents.json` に 1 エントリ
- 手順の詳細: [CONTRIBUTING.md](CONTRIBUTING.md)
- 脆弱性の報告: [SECURITY.md](SECURITY.md)

## このサイト自身について

このリポジトリもレジストリに登録し、同じバッジを貼っています。ルールを自分に適用しない仕組みは信用されないため、ビルドと運用も同じ基準で動かしています。外部フォント・解析タグ・CDN は読み込まず、本番のみ CSP を付けています。

## ライセンス

MIT。[LICENSE](LICENSE) を参照してください。
