# Issue-001: Image2.0 / Responses API direct generation design

- Priority: P3
- Status: done
- Phase: 02-specification
- Source: [TODO.md](../TODO.md)
- Created: 2026-05-31

## Summary

Image2.0 や Responses API を拡張から直接呼び出す場合の追加設計を行う候補だった。Close判断により、現行範囲では prompt pack の作成とコピーに限定し、外部 API 送信は実装しない方針を確定した。

## Close Decision

拡張は利用者の VS Code Codex 環境または Image2.0 側への handoff を行うだけで、OpenAI API / Responses API / Image2.0 API を直接呼び出さない。したがって APIキー保管、API課金確認、参照画像送信同意、API応答ログ抑制、retry / rate limit / 二重課金制御は現行拡張の追加対応対象外である。

将来、拡張内の直接生成を新機能として承認する場合は、この Issue を再利用せず、新しい Issue で要件、リスク、同意 UI、SecretStorage、ログ抑制、Restricted Mode 条件、課金失敗時の扱いを定義してから実装する。

## Acceptance Criteria

- [x] README、requirements、specification、architecture が API 直呼びなしの handoff 前提で一致している。
- [x] `src/workflow.cjs` は prompt pack 生成とレビュー支援だけを扱い、外部 API 呼び出しを持たない。
- [x] `extension.js` は VS Code UI、セッション保存、コピー、生成済み画像の読み戻しに限定され、APIキー入力や API client を持たない。
- [x] package configuration に APIキー設定を追加していない。
- [x] OpenAI SDK、Responses API、Images API、`fetch` による直接生成呼び出しがないことを契約テストで検証している。
- [x] 現行範囲では APIキー保管、課金確認、送信画像同意、API応答ログ抑制の追加実装が不要であると判断した。

## Closed Alpha Checks

- [x] README は OpenAI API や ChatGPT へ直接画像生成リクエストを送らないことを明記している。
- [x] `src/workflow.cjs` は prompt pack 生成だけを担当し、外部 API 呼び出しを持たない。
- [x] `extension.js` は参照画像登録、prompt pack 保存、コピー、レビューに限定されている。
- [x] QCDS known limits に直接生成を現行範囲外とする close 判断を残す。

## Evidence

- [Issues/0005-issue-001-close.md](0005-issue-001-close.md): Issue-001 の close 判断。
- [Issues/0004-image2-0-vs-code-codex.md](0004-image2-0-vs-code-codex.md): Image2.0 実行方式を Codex / Image2.0 側 handoff として整理済み。
- [tests/package-contract.test.cjs](../tests/package-contract.test.cjs): 直接 API 呼び出しなしの契約を検証。

## Codex Sessions

- 2026-05-31T10:30:17.692Z `codex-session-20260531103017-bt8gdo` - All Work Items (VS Code Codex handoff); access=danger-full-access; model=gpt-5.5; intelligence=xhigh; [prompt](c:/Users/gkkjh/AppData/Roaming/Code/User/workspaceStorage/23ff71ce3c4cad0814f41e70b0f99529/sunmax0731.codex-friendly-project-starter/first-prompt-20260531T103017Z.md)
