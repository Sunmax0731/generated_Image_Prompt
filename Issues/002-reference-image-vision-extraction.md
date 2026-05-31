# Issue-002: Reference image vision extraction

- Priority: P3
- Status: done
- Phase: 04-implementation
- Source: [TODO.md](../TODO.md)
- Created: 2026-05-31

## Summary

参照画像から髪型、衣装、色、装備、体型などの要素抽出を自動化する場合のモデル選定と評価データを追加する候補だった。Close判断により、現行範囲では自動認識を実装せず、ユーザー指示と選択項目で補う方針を確定した。

## Close Decision

参照画像の自動認識は、現行拡張の成功条件である prompt pack 作成、コピー、生成済み4面画像の読み戻し、人手レビューに必須ではない。拡張は参照画像パス、ユーザー指示、重視要素、禁止事項をもとに prompt pack を作るため、モデル選定、評価データ、誤抽出修正 UI、画像送信同意、推論コストの追加対応は不要である。

将来、自動要素抽出を新機能として承認する場合は、この Issue を再利用せず、新しい Issue で候補モデル、実行場所、評価データ、編集可能な抽出結果、外部送信同意、ログ抑制、Restricted Mode 条件を定義してから実装する。

## Acceptance Criteria

- [x] README、requirements、specification、architecture が自動画像認識なしの手入力 / 選択式 workflow として一致している。
- [x] `src/workflow.cjs` は参照画像パスとユーザー指示から prompt pack を作り、画像認識モデル呼び出しを持たない。
- [x] 既定の重視要素と禁止事項が、自動抽出なしでも prompt pack 作成を支える。
- [x] レビューは自動採点ではなく人手チェックリストとして定義されている。
- [x] 現行範囲ではモデル選定、評価データ、誤抽出修正 UI、外部送信同意、推論コストの追加実装が不要であると判断した。

## Closed Alpha Checks

- [x] 仕様はレビューを自動採点ではなく人手チェックリストとして定義している。
- [x] 既定の重視要素と禁止事項で画像認識なしの prompt pack 作成を支える。
- [x] QCDS known limits に画像認識を現行範囲外とする close 判断を残す。

## Evidence

- [Issues/0005-issue-001-close.md](0005-issue-001-close.md): Issue-002 の close 判断。
- [docs/specification.md](../docs/specification.md): Prompt Studio、既定の重視要素、禁止事項、人手レビューを定義。
- [src/workflow.cjs](../src/workflow.cjs): 画像認識モデルなしで prompt pack と review checklist を生成。

## Codex Sessions

- 2026-05-31T10:30:17.692Z `codex-session-20260531103017-bt8gdo` - All Work Items (VS Code Codex handoff); access=danger-full-access; model=gpt-5.5; intelligence=xhigh; [prompt](c:/Users/gkkjh/AppData/Roaming/Code/User/workspaceStorage/23ff71ce3c4cad0814f41e70b0f99529/sunmax0731.codex-friendly-project-starter/first-prompt-20260531T103017Z.md)
