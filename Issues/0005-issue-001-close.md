# Issue-001のClose判断

- Status: done
- Priority: P2
- Type: feature
- Source: local
- Draft source: codex-cli
- Phase: 02-specification
- Created: 2026-05-31
- QCDS: Quality, Cost, Delivery

## Context

Issue-001について、APIは利用せず利用者の環境を使う前提のため、API利用に関する考慮は不要とする。内容を確認し、残作業やリスクがなければIssue-001をCloseする。同様にIssue-002についてもClose可能か確認し、問題なければCloseする。

## Acceptance Criteria

- [x] Issue-001の内容が確認され、API利用前提の懸念が対象外であると判断されている
- [x] 利用者の環境を使う前提で、Issue-001に追加対応が不要か確認されている
- [x] Issue-002についてもClose可能か確認されている
- [x] Closeして問題ない場合は対象IssueがCloseされている
- [x] Closeしない場合は残理由と次の対応が記録されている

## Resolution

Issue-001 は、拡張が OpenAI API / Responses API / Image2.0 API を直接呼び出さず、利用者の VS Code Codex 環境または Image2.0 側へ prompt pack を渡す運用を正式前提にするため close した。APIキー保管、API課金確認、送信画像同意、API応答ログ抑制は、拡張から外部 API へ送信しない限り追加実装の対象外である。

Issue-002 も、参照画像の自動認識を現行範囲に含めず、ユーザー指示、重視要素、禁止事項、人手レビューで closed alpha の品質を担保するため close した。自動抽出を将来追加する場合は、新しい承認済み作業としてモデル選定、評価データ、編集可能な抽出結果、送信同意を再定義する。

## Evidence

- [README.md](../README.md) は OpenAI API や ChatGPT へ直接画像生成リクエストを送らないことを明記している。
- [docs/requirements.md](../docs/requirements.md)、[docs/specification.md](../docs/specification.md)、[docs/architecture.md](../docs/architecture.md) は Image2.0 handoff と API client なしの境界を定義している。
- [src/workflow.cjs](../src/workflow.cjs) は prompt pack 生成とレビュー項目だけを扱い、外部モデル呼び出しを持たない。
- [extension.js](../extension.js) は VS Code UI、セッション保存、コピー、画像パス登録に限定され、APIキー入力や fetch / OpenAI SDK 呼び出しを持たない。
- [tests/package-contract.test.cjs](../tests/package-contract.test.cjs) は OpenAI SDK、APIキー設定、Responses / Images API、fetch 直呼びがないことを検証する。

## Notes

- Closeしない理由は残っていない。Issue-003 の公開 gate は別作業として blocked のまま残す。
