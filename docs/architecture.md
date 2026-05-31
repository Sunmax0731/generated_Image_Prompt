# 設計

## 方針

ドメイン共通の設計方針に合わせ、コアワークフローと VS Code platform binding を分離する。外部 API 連携は MVP から切り離し、prompt pack の品質とレビュー手順を先に固定する。

## モジュール

- `extension.js`: VS Code activation、Command Palette、Tree View、Webview、Workspace Trust、ファイル保存、ローカル画像読み込み。
- `src/workflow.cjs`: セッション正規化、4面 prompt pack 生成、参照画像メタデータ判定、参照画像概要作成、レビュー項目作成。
- `tests/*.test.cjs`: VS Code API なしで動く代表シナリオと manifest 契約テスト。
- `tools/platform-runtime-gate.cjs`: activation、command、Tree View、webview、Workspace Trust の静的 gate。
- `tools/qcds-evaluate.cjs`: QCDS grades と証跡の機械検証。

## VS Code 契約

- activation events は command と Tree View を明示する。
- Command Palette から全主要操作を呼べる。
- Activity Bar に `Tripo Prompt` view container を追加する。
- Tree View は workflow status を表示し、Webview へ遷移する。
- Webview は VS Code theme variables を使い、外部スクリプトを読み込まない。
- Webview の画像プレビューは data URI を使い、ワークスペース外の参照画像パスを local resource root に再導入しない。
- `capabilities.untrustedWorkspaces.supported` は `limited` とする。

## OpenAI プロンプト設計

OpenAI の最新モデルと prompt guidance の考え方に合わせ、prompt pack は outcome-first で始める。細かい手順固定よりも、成功条件、制約、参照画像の扱い、禁止事項、停止条件を明示する。

## Image2.0 実行境界

closed alpha の extension runtime は OpenAI SDK、Responses API client、fetch による外部生成呼び出し、APIキー設定を持たない。Image2.0 は VS Code Codex 環境または外部 Image2.0 側への prompt handoff として扱い、拡張は生成済み画像の読み戻しとレビューに責務を限定する。

## リスクと対策

- 参照画像の自動解析は未実装: ユーザー指示と選択項目で補う。[Issue-002](../Issues/002-reference-image-vision-extraction.md) で現行範囲から外す close 判断済み。Prompt Studio の特徴概要は画像形式、寸法、構図、読み込み状態、指示欄から作る。
- Image2.0 直接生成は未実装: prompt handoff と生成済み画像レビューに絞る。[Issue-001](../Issues/001-openai-api-direct-generation.md) で現行範囲から外す close 判断済み。
- 画像ファイルの永続参照切れ: セッションにはパスを保存し、レビュー時に存在チェックを表示する。
- Restricted Mode の誤書き込み: 書き込みコマンドの前に Workspace Trust を確認する。
- 公開作業は未実施: closed alpha 手動確認後に [Issue-003](../Issues/003-vsix-marketplace-github-release.md) で VSIX、Marketplace、GitHub Release の gate を閉じる。
