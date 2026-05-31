# QCDS 評価

## 評価結果

| 観点 | 評価 | 根拠 |
| --- | --- | --- |
| Quality | A- | 4面 prompt pack、禁止事項既定、単体テスト、platform runtime gate、文字化け検査がある。実 Image2.0 生成品質は手動確認が残る。 |
| Cost | A+ | 外部 API 呼び出しと追加依存を持たず、Image2.0 は VS Code Codex 環境への handoff として扱うため、closed alpha の拡張側運用費が低い。 |
| Delivery | A- | 要件、仕様、設計、実装、検証、release docs、local Issues、docs ZIP がそろう。VSIX と Extension Host 手動確認は prerelease 前タスク。 |
| Satisfaction | A- | VS Code 内で参照画像登録、prompt pack 生成、4画像レビューまで進められる。画像認識と直接生成は blocked Issue として追跡する。 |

## platform runtime gate

VS Code 拡張の gate は activation、command、Tree View、webview、Workspace Trust の契約確認とする。結果は `dist/runtime-gate.json` に出力する。

## 自動検証

```powershell
npm test
```

## 手動検証

`docs/manual-test.md` に Extension Development Host と Image2.0 連携の確認手順を残す。

## Issue backlog

`TODO.md` の未完了継続候補は `Issues/README.md` から local Issue として追跡する。closed alpha の QCDS は blocked follow-up を既知制約として扱い、prerelease 昇格時に Issue status と release checklist を同期する。

Issue-0004 は API 直呼びなしの Codex handoff 前提として完了済みであり、Cost と Satisfaction の評価根拠に含める。
