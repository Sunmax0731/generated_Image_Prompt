# Issue-001: Image2.0 / Responses API direct generation design

- Priority: P3
- Status: blocked
- Phase: 02-specification
- Source: [TODO.md](../TODO.md)
- Created: 2026-05-31

## Summary

Image2.0 や Responses API を拡張から直接呼び出す場合の追加設計を行う。closed alpha では prompt pack の作成とコピーに限定し、外部 API 送信は実装しない。

## Blocked Reason

closed alpha は外部 API 直接呼び出しを範囲外にしている。APIキー保管、課金確認、送信画像の明示同意、ログ抑制、失敗時の再送制御、生成物保存範囲について承認済み設計がない。

## Next Action

closed alpha の手動確認後、直接生成を prerelease 以降の対象にするか判断する。対象にする場合は、下記の受け入れ条件を満たす仕様とテストを先に追加する。

## Acceptance Criteria

- [ ] APIキー保管方式を VS Code SecretStorage などの workspace 外 secret に限定する。
- [ ] 送信前に課金が発生する操作であることを UI 上で明示し、ユーザー確認なしに送信しない。
- [ ] 参照画像を外部 API へ送信する前に、画像ごとの同意と送信対象一覧を表示する。
- [ ] prompt、画像パス、API応答本文を extension host の通常ログへ出さない。
- [ ] 失敗時の retry、キャンセル、rate limit、課金二重発生の扱いを仕様化する。
- [ ] Restricted Mode では APIキー登録、参照画像送信、生成結果保存を実行しない。
- [ ] 直接 API 呼び出しなしの既存 handoff フローを維持する。

## Closed Alpha Checks

- [x] README は OpenAI API や ChatGPT へ直接画像生成リクエストを送らないことを明記している。
- [x] `src/workflow.cjs` は prompt pack 生成だけを担当し、外部 API 呼び出しを持たない。
- [x] `extension.js` は参照画像登録、prompt pack 保存、コピー、レビューに限定されている。
- [x] QCDS known limits に直接生成未実装を残す。

## Codex Sessions

- 2026-05-31T10:30:17.692Z `codex-session-20260531103017-bt8gdo` - All Work Items (VS Code Codex handoff); access=danger-full-access; model=gpt-5.5; intelligence=xhigh; [prompt](c:/Users/gkkjh/AppData/Roaming/Code/User/workspaceStorage/23ff71ce3c4cad0814f41e70b0f99529/sunmax0731.codex-friendly-project-starter/first-prompt-20260531T103017Z.md)
