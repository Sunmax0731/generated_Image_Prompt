# TODO

## 作業契約

- [x] 要件定義: Tripo3D向け4面画像プロンプト作成ワークフローを定義する。
- [x] 仕様: 画像読込、重視要素、禁止事項、4面プロンプト、レビューの操作仕様を定義する。
- [x] 設計: VS Code activation、Command Palette、Tree View、Webview、Workspace Trust の責務を分ける。
- [x] 実装: MVP拡張、純粋ロジック、セッション保存、prompt pack生成、レビュー支援を実装する。
- [x] 検証: 自動テスト、platform runtime gate、文字化け検査、QCDS検査、docs ZIPを実行する。
- [x] リリース準備: README、AGENTS、SKILL、導入/操作/手動テスト/リリースdocsをそろえる。

## 継続候補

- [ ] [P3][Issue-001](Issues/001-openai-api-direct-generation.md) Image2.0やResponses APIを直接呼び出す場合は、APIキー保管、課金、送信画像の同意、ログ抑制を追加設計する。
  - Status: blocked
  - Blocked: closed alpha は外部 API 直接呼び出しを範囲外にしており、APIキー保管、課金確認、送信画像同意、ログ抑制の承認済み設計がない。
  - Next: closed alpha 手動確認後、Issue-001 の受け入れ条件に沿って設計レビューと実装可否判断を行う。
- [ ] [P3][Issue-002](Issues/002-reference-image-vision-extraction.md) 画像認識で参照画像の要素抽出を自動化する場合は、モデル選定と評価データを追加する。
  - Status: blocked
  - Blocked: closed alpha は参照画像の自動認識を範囲外にしており、モデル候補、評価データ、誤抽出時の人手修正フローが未承認。
  - Next: 代表キャラクター画像の評価セットを定義し、Issue-002 の基準でモデル選定と評価計画を作る。
- [ ] [P3][Issue-003](Issues/003-vsix-marketplace-github-release.md) VSIX署名、Marketplace公開、GitHub Release作成はclosed alphaの手動確認後に実施する。
  - Status: blocked
  - Blocked: Extension Development Host、実 Image2.0 生成、VSIX インストールの手動確認が未完了で、公開資格情報と署名手順も未確認。
  - Next: 手動確認を完了してから、Issue-003 の公開チェックリストに沿って prerelease 判断を行う。

## Work Items
- [x] [P2] [Phase:02-specification] Image2.0をVS Code Codex環境で実行する [Issue](Issues/0004-image2-0-vs-code-codex.md) [QCDS:Cost,Satisfaction]
  - Status: done
  - Evidence: README、requirements、specification、architecture、QCDS、package-contract test で API 直呼びなしの Codex handoff 前提を同期した。
