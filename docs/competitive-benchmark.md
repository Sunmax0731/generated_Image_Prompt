# 競合・標準比較

## 比較対象

- VS Code Extension API の公式標準。
- 一般的な prompt manager 拡張。
- 画像生成用の汎用メモ、Markdown テンプレート運用。
- Tripo3D 向けの手動4面画像作成ワークフロー。

## 評価観点

- VS Code 統合: Command Palette、Tree View、Webview、Workspace Trust に対応しているか。
- Tripo3D 適合: 前面、背面、左面、右面の4面を明確に扱うか。
- 背景排除: 資料画像向けに背景、文字、影、パースを既定で除外するか。
- レビュー: 生成後の4画像を整合チェックできるか。
- 再現性: prompt pack とセッションが保存されるか。

## 結果

本 MVP は Tripo3D の4面入力に特化しているため、汎用 prompt manager より作業工程が短い。一方で、画像認識と Image2.0 直接生成は未実装であり、完全自動化ではなく prompt handoff 型である。

