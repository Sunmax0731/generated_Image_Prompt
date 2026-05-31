# Issues

このディレクトリは `TODO.md` の継続候補をローカル Issue として管理する。Status は `open`、`in-progress`、`blocked`、`done` のいずれかを使う。

## Backlog

| Priority | Issue | Status | Source | Blocked reason | Next action |
| --- | --- | --- | --- | --- | --- |
| P2 | [Issue-0004: Image2.0をVS Code Codex環境で実行する](0004-image2-0-vs-code-codex.md) | done | `TODO.md` phase=02-specification | なし。API 直呼びなしの Codex handoff として仕様化済み。 | closed alpha の手動確認で handoff 手順を確認する。 |
| P3 | [Issue-001: Image2.0 / Responses API direct generation design](001-openai-api-direct-generation.md) | blocked | `TODO.md` phase=02-specification | closed alpha は直接 API 呼び出しを範囲外にしており、APIキー保管、課金確認、画像送信同意、ログ抑制の承認済み設計がない。 | closed alpha 手動確認後に設計レビューと実装可否判断を行う。 |
| P3 | [Issue-002: Reference image vision extraction](002-reference-image-vision-extraction.md) | blocked | `TODO.md` phase=04-implementation | 参照画像の自動認識は範囲外で、モデル候補、評価データ、誤抽出時の人手修正フローが未承認。 | 代表キャラクター画像の評価セットを定義し、モデル選定と評価計画を作る。 |
| P3 | [Issue-003: VSIX / Marketplace / GitHub Release](003-vsix-marketplace-github-release.md) | blocked | `TODO.md` phase=06-release | Extension Development Host、実 Image2.0 生成、VSIX インストールの手動確認が未完了で、公開資格情報と署名手順も未確認。 | 手動確認を完了してから prerelease 判断を行う。 |

## Sync Rules

- `TODO.md` の該当行から Issue をリンクする。
- Issue の Status、blocked reason、next action を変更した場合は `TODO.md` も同期する。
- closed alpha の release evidence は blocked follow-up を残したまま成立してよいが、prerelease では Issue-003 の手動 gate を閉じる。
