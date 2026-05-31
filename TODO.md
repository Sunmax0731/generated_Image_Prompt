# TODO

## 作業契約

- [x] 要件定義: Tripo3D向け4面画像プロンプト作成ワークフローを定義する。
- [x] 仕様: 画像読込、重視要素、禁止事項、4面プロンプト、レビューの操作仕様を定義する。
- [x] 設計: VS Code activation、Command Palette、Tree View、Webview、Workspace Trust の責務を分ける。
- [x] 実装: MVP拡張、純粋ロジック、セッション保存、prompt pack生成、レビュー支援を実装する。
- [x] 検証: 自動テスト、platform runtime gate、文字化け検査、QCDS検査、docs ZIPを実行する。
- [x] リリース準備: README、AGENTS、SKILL、導入/操作/手動テスト/リリースdocsをそろえる。

## 継続候補

- [ ] Image2.0やResponses APIを直接呼び出す場合は、APIキー保管、課金、送信画像の同意、ログ抑制を追加設計する。
- [ ] 画像認識で参照画像の要素抽出を自動化する場合は、モデル選定と評価データを追加する。
- [ ] VSIX署名、Marketplace公開、GitHub Release作成はclosed alphaの手動確認後に実施する。
