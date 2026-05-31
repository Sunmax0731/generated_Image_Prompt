# Issue-002: Reference image vision extraction

- Priority: P3
- Status: blocked
- Phase: 04-implementation
- Source: [TODO.md](../TODO.md)
- Created: 2026-05-31

## Summary

参照画像から髪型、衣装、色、装備、体型などの要素抽出を自動化する場合のモデル選定と評価データを追加する。closed alpha ではユーザー指示と選択項目で補う。

## Blocked Reason

参照画像の自動認識は MVP 範囲外であり、候補モデル、評価データ、誤抽出時の修正 UI、画像送信同意、推論コストの扱いが未承認。

## Next Action

代表キャラクター画像の小さな評価セットを作り、手入力の prompt pack と自動抽出案を比較する評価設計を先に作る。

## Acceptance Criteria

- [ ] 候補モデル、実行場所、入力画像サイズ、コスト、ライセンス、データ保持条件を比較する。
- [ ] 少なくとも前面主体、背面あり、左右差あり、小物あり、複雑衣装ありの評価データを定義する。
- [ ] 抽出対象を silhouette、face-and-head、costume、color-palette、materials、signature-accessories に対応付ける。
- [ ] 誤抽出をユーザーが編集または破棄できる UI と保存形式を仕様化する。
- [ ] 参照画像を外部モデルへ送る場合は Issue-001 の同意、ログ抑制、Restricted Mode 条件を満たす。
- [ ] 自動抽出なしでも既存 prompt pack 生成が同じ品質で使える。

## Closed Alpha Checks

- [x] 仕様はレビューを自動採点ではなく人手チェックリストとして定義している。
- [x] 既定の重視要素と禁止事項で画像認識なしの prompt pack 作成を支える。
- [x] QCDS known limits に画像認識未実装を残す。

## Codex Sessions

- 2026-05-31T10:30:17.692Z `codex-session-20260531103017-bt8gdo` - All Work Items (VS Code Codex handoff); access=danger-full-access; model=gpt-5.5; intelligence=xhigh; [prompt](c:/Users/gkkjh/AppData/Roaming/Code/User/workspaceStorage/23ff71ce3c4cad0814f41e70b0f99529/sunmax0731.codex-friendly-project-starter/first-prompt-20260531T103017Z.md)
