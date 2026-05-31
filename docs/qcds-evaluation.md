# QCDS 評価

## 評価結果

| 観点 | 評価 | 根拠 |
| --- | --- | --- |
| Quality | A- | 4面 prompt pack、禁止事項既定、単体テスト、platform runtime gate、文字化け検査がある。実 Image2.0 生成品質は手動確認が残る。 |
| Cost | A+ | 外部 API 呼び出しと追加依存を持たず、closed alpha の運用費が低い。 |
| Delivery | A- | 要件、仕様、設計、実装、検証、release docs、docs ZIP がそろう。VSIX と Extension Host 手動確認は prerelease 前タスク。 |
| Satisfaction | A- | VS Code 内で参照画像登録、prompt pack 生成、4画像レビューまで進められる。画像認識と直接生成は未実装。 |

## platform runtime gate

VS Code 拡張の gate は activation、command、Tree View、webview、Workspace Trust の契約確認とする。結果は `dist/runtime-gate.json` に出力する。

## 自動検証

```powershell
npm test
```

## 手動検証

`docs/manual-test.md` に Extension Development Host と Image2.0 連携の確認手順を残す。

