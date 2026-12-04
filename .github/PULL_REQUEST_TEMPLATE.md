## 変更内容

<!-- 何を変えたかを 1〜3 行で。 -->

## 種類

- [ ] レジストリへの登録・更新（`src/data/registry.json`）
- [ ] エージェントの追加（`src/data/agents.json`）
- [ ] サイトの実装・文言
- [ ] 依存の更新
- [ ] その他

## 確認したこと

- [ ] `npm run verify:registry` が通る
- [ ] `npm run format:check` / `npm run lint` / `npm run check` / `npm run build` が通る
- [ ] レジストリを変更した場合、証跡の URL が対象コミットを含んでいる
- [ ] レジストリを変更した場合、`expiresAt` が `verifiedAt` + 365 日になっている
- [ ] 画像やロゴを変えた場合、`npm run assets` を実行した

## 補足

<!-- 判断に迷った点、レビューで見てほしい点。 -->
