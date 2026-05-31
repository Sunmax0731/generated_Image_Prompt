# 要件定義

## 目的

Tripo3D の4画像入力に合わせて、キャラクターの前面、背面、左面、右面を Image2.0 で生成するためのプロンプトを VS Code 上で作成、保存、レビューできるようにする。

## ユーザー

- キャラクター資料画像から 3D 生成用の4面画像を作りたい制作者。
- Codex / ChatGPT の画像生成を使うが、視点差や背景混入を避けたいユーザー。
- VS Code 内で作業記録、プロンプト、レビュー結果を管理したいユーザー。

## 機能要件

1. 参照画像を1枚以上読み込める。
2. ユーザー指示を入力できる。
3. 重視要素を選択できる。
4. 禁止事項を選択できる。
5. 背景排除を既定の禁止事項に含める。
6. 前面、背面、左面、右面の4プロンプトを生成できる。
7. 4プロンプトをクリップボードへコピーできる。
8. 外部で生成した4画像を読み込める。
9. 4画像のレビュー項目を表示できる。
10. セッションをワークスペースに保存できる。
11. 登録済み参照画像を Prompt Studio 上でプレビューできる。
12. 参照画像の件数、形式、寸法、構図、読み込み状態、指示欄に基づく特徴概要を表示できる。

## 非機能要件

- VS Code extension host で動作する。
- Command Palette、Tree View、Webview から主要操作を実行できる。
- Workspace Trust に対応し、Restricted Mode では書き込み操作を止める。
- プロンプト生成ロジックは VS Code API から分離して単体テストできる。
- 文字化け断片や制御文字を正式成果物へ残さない。

## 範囲外

- Image2.0 や OpenAI API への直接送信。[Issue-001](../Issues/001-openai-api-direct-generation.md) で利用者環境への handoff 前提として close 済み。
- 参照画像の自動画像認識。[Issue-002](../Issues/002-reference-image-vision-extraction.md) で手入力、選択項目、人手レビューで補う前提として close 済み。Prompt Studio の特徴概要は画像認識ではなく、ローカルメタデータとユーザー指示に基づく安全な表示に限定する。
- Marketplace 公開、VSIX 署名、GitHub Release 作成。後続候補は [Issue-003](../Issues/003-vsix-marketplace-github-release.md) で blocked として管理する。

## 後続ゲート

closed alpha の完了条件は prompt pack 作成、コピー、保存、レビュー支援に限定する。外部 API 送信と画像認識は現行範囲から外して close 済みであり、再提案する場合は新しい承認済み Issue で仕様、同意、ログ抑制、評価データを定義する。公開作業は `TODO.md` と `Issues/` の Issue-003 を更新してから prerelease 対象に昇格する。

## Image2.0 実行前提

Image2.0 の実行は拡張内部では行わない。拡張は VS Code Codex 環境または Image2.0 側へ渡す prompt pack を作り、ユーザーが外部側で生成した4画像を読み戻す。したがって closed alpha の拡張要件には OpenAI APIキー設定、API課金確認、API client 実装を含めない。

## 完了条件

- 代表シナリオの単体テストが通る。
- activation、command、Tree View、webview、Workspace Trust の runtime gate が通る。
- QCDS と manual test 手順が文書化される。
- docs ZIP が作成される。
