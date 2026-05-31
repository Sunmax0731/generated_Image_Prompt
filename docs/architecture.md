# 設計

## 方針

ドメイン共通の設計方針に合わせ、コアワークフローと VS Code platform binding を分離する。外部 API 連携は MVP から切り離し、prompt pack の品質とレビュー手順を先に固定する。

## モジュール

- `extension.js`: VS Code activation、Command Palette、Tree View、Webview、Workspace Trust、ファイル保存。
- `src/workflow.cjs`: セッション正規化、4面 prompt pack 生成、レビュー項目作成。
- `tests/*.test.cjs`: VS Code API なしで動く代表シナリオと manifest 契約テスト。
- `tools/platform-runtime-gate.cjs`: activation、command、Tree View、webview、Workspace Trust の静的 gate。
- `tools/qcds-evaluate.cjs`: QCDS grades と証跡の機械検証。

## VS Code 契約

- activation events は command と Tree View を明示する。
- Command Palette から全主要操作を呼べる。
- Activity Bar に `Tripo Prompt` view container を追加する。
- Tree View は workflow status を表示し、Webview へ遷移する。
- Webview は VS Code theme variables を使い、外部スクリプトを読み込まない。
- `capabilities.untrustedWorkspaces.supported` は `limited` とする。

## OpenAI プロンプト設計

OpenAI の最新モデルと prompt guidance の考え方に合わせ、prompt pack は outcome-first で始める。細かい手順固定よりも、成功条件、制約、参照画像の扱い、禁止事項、停止条件を明示する。

## リスクと対策

- 参照画像の自動解析は未実装: ユーザー指示と選択項目で補う。
- Image2.0 直接生成は未実装: prompt handoff と生成済み画像レビューに絞る。
- 画像ファイルの永続参照切れ: セッションにはパスを保存し、レビュー時に存在チェックを表示する。
- Restricted Mode の誤書き込み: 書き込みコマンドの前に Workspace Trust を確認する。

