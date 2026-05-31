# Issues

このディレクトリは `TODO.md` の継続候補をローカル Issue として管理する。Status は `open`、`in-progress`、`blocked`、`done` のいずれかを使う。

## Backlog

| Priority | Issue | Status | Source | Blocked reason | Next action |
| --- | --- | --- | --- | --- | --- |
| P2 | [Issue-0004: Image2.0をVS Code Codex環境で実行する](0004-image2-0-vs-code-codex.md) | done | `TODO.md` phase=02-specification | なし。API 直呼びなしの Codex handoff として仕様化済み。 | closed alpha の手動確認で handoff 手順を確認する。 |
| P2 | [Issue-0006: 参照画像をダッシュボードに表示](0006-issue.md) | done | `TODO.md` phase=03-design | なし。Prompt Studio 上で参照画像を data URI プレビューし、ワークスペース外画像と missing/unreadable 代替表示に対応済み。 | closed alpha の手動確認で参照画像プレビューを確認する。 |
| P2 | [Issue-0007: 画像特徴概要のテキスト表示](0007-issue.md) | done | `TODO.md` phase=03-design | なし。画像認識モデルは使わず、形式、寸法、構図、読み込み状態、指示欄に基づく安全な概要を表示済み。 | closed alpha の手動確認で概要更新と未読み込み時表示を確認する。 |
| P3 | [Issue-001: Image2.0 / Responses API direct generation design](001-openai-api-direct-generation.md) | done | `TODO.md` phase=02-specification | なし。拡張は利用者環境への prompt handoff に限定し、直接 API 呼び出しを現行範囲から外す判断で close 済み。 | 将来直接生成を追加する場合は新しい承認済み Issue を作る。 |
| P3 | [Issue-002: Reference image vision extraction](002-reference-image-vision-extraction.md) | done | `TODO.md` phase=04-implementation | なし。参照画像の自動認識は現行範囲から外し、手入力、重視要素、禁止事項、人手レビューで補う判断で close 済み。 | 将来自動要素抽出を追加する場合は新しい承認済み Issue を作る。 |
| P3 | [Issue-003: VSIX / Marketplace / GitHub Release](003-vsix-marketplace-github-release.md) | blocked | `TODO.md` phase=06-release | Extension Development Host、実 Image2.0 生成、VSIX インストールの手動確認が未完了で、公開資格情報と署名手順も未確認。 | 手動確認を完了してから prerelease 判断を行う。 |

## Sync Rules

- `TODO.md` の該当行から Issue をリンクする。
- Issue の Status、blocked reason、next action を変更した場合は `TODO.md` も同期する。
- closed alpha の release evidence は Issue-003 の blocked follow-up を残したまま成立してよいが、prerelease では Issue-003 の手動 gate を閉じる。
