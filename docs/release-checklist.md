# リリース準備チェックリスト

## closed alpha

- [x] README が現在の実装と一致している。
- [x] AGENTS.md と SKILL.md が作業開始順と検証手順を説明している。
- [x] 要件、仕様、設計 docs がある。
- [x] 手動テスト手順がある。
- [x] 導入手順とユーザーガイドがある。
- [x] QCDS 評価と strict metrics がある。
- [x] 参照画像プレビューと画像特徴概要が Prompt Studio で確認できる。
- [x] platform runtime gate が `dist/runtime-gate.json` を出す。
- [x] docs ZIP が `dist/generated_Image_Prompt-docs.zip` に出る。
- [x] `TODO.md` の継続候補が `Issues/` の local backlog にリンクされている。

## prerelease 前に必要な手動作業

- [ ] VS Code Extension Development Host で代表シナリオを実行する。
- [ ] Image2.0 で実際に4面画像を生成し、Review 手順を確認する。
- [ ] VSIX 作成とインストールを確認する。
- [ ] GitHub Release を作る場合は `docs/releases/<tag>.md` を本文として使い、docs ZIP を asset に添付する。

## close済み scope decision

- [Issue-001](../Issues/001-openai-api-direct-generation.md): Image2.0 / Responses API 直接呼び出しは現行範囲外。
- [Issue-002](../Issues/002-reference-image-vision-extraction.md): 参照画像の自動要素抽出は現行範囲外。

## blocked follow-up

- [Issue-003](../Issues/003-vsix-marketplace-github-release.md): VSIX 署名、Marketplace 公開、GitHub Release。
