# 参照画像をダッシュボードに表示

- Status: done
- Priority: P2
- Type: feature
- Source: local
- Draft source: codex-cli
- Phase: 03-design
- Created: 2026-05-31
- QCDS: Quality, Satisfaction

## Context

アップロードした参照画像が VS Code のダッシュボード「Generated Image Prompt Studio」上で表示されない。既存 GUI 指定の優先度、種別、工程を尊重しつつ、参照画像アップロード後にダッシュボードで確認できる状態にする。

## Acceptance Criteria

- [x] 参照画像をアップロードした後、Generated Image Prompt Studio のダッシュボード上に画像プレビューが表示される。
- [x] 既存セッションに登録済みの参照画像を開いた場合も、ダッシュボード上で表示状態が復元される。
- [x] 画像が存在しない、または読み込めない場合は、表示領域が壊れず適切な代替表示になる。
- [x] 参照画像表示の変更によって既存のプロンプト生成フローが壊れない。

## Close Evidence

- `extension.js`: 参照画像と生成済み画像を Webview 用 data URI として描画し、ワークスペース外の画像パスでも local resource root に依存しない表示にした。
- `extension.js`: missing / unreadable / preview unavailable のメタ表示を追加し、表示領域が壊れない代替表示にした。
- `tests/workflow.test.cjs`: 画像メタデータ検出と参照画像概要の代表ケースを追加した。
- `npm test`: 2026-05-31 に実行し、18 tests / platform runtime gate / QCDS / docs ZIP / closed alpha guard が PASS。

## Notes

-

## Codex Sessions

- 2026-05-31T11:19:08.790Z `codex-session-20260531111908-sqb251` - All Work Items (VS Code Codex handoff); access=danger-full-access; model=gpt-5.5; intelligence=xhigh; [prompt](c:/Users/gkkjh/AppData/Roaming/Code/User/workspaceStorage/23ff71ce3c4cad0814f41e70b0f99529/sunmax0731.codex-friendly-project-starter/first-prompt-20260531T111908Z.md)
- 2026-05-31T12:08:13.193Z `codex-session-20260531120813-6ixrxz` - Work Item: 参照画像をダッシュボードに表示 (VS Code Codex handoff); access=danger-full-access; model=gpt-5.5; intelligence=xhigh; [prompt](c:/Users/gkkjh/AppData/Roaming/Code/User/workspaceStorage/23ff71ce3c4cad0814f41e70b0f99529/sunmax0731.codex-friendly-project-starter/first-prompt-20260531T120813Z.md)
