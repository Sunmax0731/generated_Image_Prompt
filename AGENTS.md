# AGENTS

このリポジトリは `D:\AI\VSCodeExtension\generated_Image_Prompt` の VS Code 拡張です。

## 作業開始順

1. `README.md` を確認する。
2. `AGENTS.md` を確認する。
3. `SKILL.md` を確認する。
4. `TODO.md` と `docs/` のチェックリストを作業契約として扱う。
5. `package.json`、`extension.js`、`src/workflow.cjs` の順に実装契約を確認する。

## 作業ルール

- 正規パスは `D:\AI` を基準にし、旧基準パスを再導入しない。
- Markdown 文書は日本語を基本にし、UTF-8 として読み直せる状態を維持する。
- `created_idea` や外部資料から文字化け断片をコピーしない。
- コアロジックは `src/workflow.cjs` に置き、VS Code API 依存は `extension.js` に閉じ込める。
- 参照画像や生成画像の実ファイルはワークスペース外を参照してよいが、拡張が保存するセッションは `.tripo-image-prompt/session.json` に限定する。
- Restricted Mode では閲覧とコピーを許可し、参照画像登録やセッション書き込みは Workspace Trust 後に実行する。

## Git と検証

- 作業ブランチは `codex/<task-summary>` を1本だけ使う。
- 完了前に `npm test` を実行する。
- `npm test` 後に `git status --short --branch` を確認する。
- `docs/qcds-strict-metrics.json` の QCDS 値は `S+ / S- / A+ / A- / B+ / B- / C+ / C- / D+ / D-` の完全一致だけを使う。
