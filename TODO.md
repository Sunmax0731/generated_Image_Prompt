# TODO

## 作業契約

- [x] 要件定義: Tripo3D向け4面画像プロンプト作成ワークフローを定義する。
- [x] 仕様: 画像読込、重視要素、禁止事項、4面プロンプト、レビューの操作仕様を定義する。
- [x] 設計: VS Code activation、Command Palette、Tree View、Webview、Workspace Trust の責務を分ける。
- [x] 実装: MVP拡張、純粋ロジック、セッション保存、prompt pack生成、レビュー支援を実装する。
- [x] 検証: 自動テスト、platform runtime gate、文字化け検査、QCDS検査、docs ZIPを実行する。
- [x] リリース準備: README、AGENTS、SKILL、導入/操作/手動テスト/リリースdocsをそろえる。

## 継続候補

- [x] [P3][Issue-001](Issues/001-openai-api-direct-generation.md) Image2.0やResponses APIを直接呼び出す場合は、APIキー保管、課金、送信画像の同意、ログ抑制を追加設計する。
  - Status: done
  - Closed: 利用者の VS Code Codex 環境または Image2.0 側への handoff を正式前提とし、拡張から API を直接呼ばないため追加対応不要と判断した。
  - Evidence: [Issue-001のClose判断](Issues/0005-issue-001-close.md) で README、仕様、設計、実装契約、契約テストを確認した。
- [x] [P3][Issue-002](Issues/002-reference-image-vision-extraction.md) 画像認識で参照画像の要素抽出を自動化する場合は、モデル選定と評価データを追加する。
  - Status: done
  - Closed: 参照画像の自動認識は現行範囲に含めず、ユーザー指示、重視要素、禁止事項、人手レビューで補えるため追加対応不要と判断した。
  - Evidence: [Issue-001のClose判断](Issues/0005-issue-001-close.md) で Issue-002 の残作業なしを確認した。
- [ ] [P3][Issue-003](Issues/003-vsix-marketplace-github-release.md) VSIX署名、Marketplace公開、GitHub Release作成はclosed alphaの手動確認後に実施する。
  - Status: blocked
  - Blocked: Extension Development Host、実 Image2.0 生成、VSIX インストールの手動確認が未完了で、公開資格情報と署名手順も未確認。
  - Next: 手動確認を完了してから、Issue-003 の公開チェックリストに沿って prerelease 判断を行う。

## Work Items
- [x] [P2] [Phase:02-specification] Image2.0をVS Code Codex環境で実行する [Issue](Issues/0004-image2-0-vs-code-codex.md) [QCDS:Cost,Satisfaction]
  - Status: done
  - Evidence: README、requirements、specification、architecture、QCDS、package-contract test で API 直呼びなしの Codex handoff 前提を同期した。
- [x] [P2] [Phase:02-specification] Issue-001のClose判断 [Issue](Issues/0005-issue-001-close.md) [QCDS:Quality,Cost,Delivery]
  - Status: done
  - Evidence: Issue-001 と Issue-002 を API/画像認識なしの利用者環境 handoff 前提で close し、TODO、Issues、docs、QCDS/release 証跡、契約テストを同期した。
- [x] [P2] [Phase:03-design] 参照画像をダッシュボードに表示 [Issue](Issues/0006-issue.md) [QCDS:Quality,Satisfaction]
  - Status: done
  - Evidence: Prompt Studio の参照画像を data URI プレビューに変更し、ワークスペース外画像、既存セッション復元、missing/unreadable 代替表示を `extension.js` と `tests/workflow.test.cjs` で確認した。
- [x] [P2] [Phase:03-design] 画像特徴概要のテキスト表示 [Issue](Issues/0007-issue.md) [QCDS:Quality,Satisfaction]
  - Status: done
  - Evidence: 参照画像の件数、形式、寸法、構図、読み込み状態、ユーザー指示に基づく安全な特徴概要を `src/workflow.cjs` に追加し、自動画像認識を再導入しない形で Prompt Studio に表示した。
