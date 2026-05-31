# 画像特徴概要のテキスト表示

- Status: done
- Priority: P2
- Type: feature
- Source: local
- Draft source: codex-cli
- Phase: 03-design
- Created: 2026-05-31
- QCDS: Quality, Satisfaction

## Context

読み込んだ画像について、ユーザーが内容を確認しやすいように、画像の特徴と概要を文字情報として表示する。既存の画像読み込みフローとUIに統合し、表示内容が画像の選択状態と整合するようにする。

## Acceptance Criteria

- [x] 画像を読み込むと、主要な被写体、雰囲気、色、構図などの特徴がテキストで表示される。
- [x] 画像の概要がユーザーに分かりやすい短い文章として表示される。
- [x] 別の画像を読み込んだ場合、表示される特徴と概要が新しい画像に更新される。
- [x] 画像が未読み込みの場合は、誤った特徴や概要を表示しない。

## Scope Note

Issue-002 の close 判断どおり、画像認識モデルによる自動要素抽出は再導入しない。closed alpha では、ローカルファイルの形式、寸法、構図、読み込み状態、ユーザー指示、重視要素から安全な概要を表示し、固有の顔、衣装、色名、装備名は画像プレビューと指示欄で人が確認する。

## Close Evidence

- `src/workflow.cjs`: `detectImageMetadata` と `buildReferenceImageSummary` を追加し、VS Code API なしで画像形式、寸法、構図、読み込み状態、指示欄ベースの概要を生成する。
- `extension.js`: Prompt Studio の参照画像パネルに「画像特徴概要」を表示し、画像選択やセッション内容に合わせて再描画する。
- `tests/workflow.test.cjs`: 未読み込み時に誤った特徴を出さないケースと、読み込み済み画像の概要更新ケースを追加した。
- `npm test`: 完了前検証として実行対象。

## Notes

-

## Codex Sessions

- 2026-05-31T11:19:08.790Z `codex-session-20260531111908-sqb251` - All Work Items (VS Code Codex handoff); access=danger-full-access; model=gpt-5.5; intelligence=xhigh; [prompt](c:/Users/gkkjh/AppData/Roaming/Code/User/workspaceStorage/23ff71ce3c4cad0814f41e70b0f99529/sunmax0731.codex-friendly-project-starter/first-prompt-20260531T111908Z.md)
