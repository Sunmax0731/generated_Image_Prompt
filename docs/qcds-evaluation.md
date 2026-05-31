# QCDS 評価

## 評価結果

| 観点 | 評価 | 根拠 |
| --- | --- | --- |
| Quality | A- | 4面 prompt pack、禁止事項既定、参照画像プレビュー、画像特徴概要、単体テスト、platform runtime gate、文字化け検査がある。実 Image2.0 生成品質は手動確認が残る。 |
| Cost | A+ | 外部 API 呼び出しと追加依存を持たず、Image2.0 は VS Code Codex 環境への handoff として扱うため、closed alpha の拡張側運用費が低い。 |
| Delivery | A- | 要件、仕様、設計、実装、検証、release docs、local Issues、docs ZIP がそろう。VSIX と Extension Host 手動確認は prerelease 前タスク。 |
| Satisfaction | A- | VS Code 内で参照画像登録、プレビュー、特徴概要、prompt pack 生成、4画像レビューまで進められる。画像認識と直接生成は現行範囲外として close 済み。 |

## platform runtime gate

VS Code 拡張の gate は activation、command、Tree View、webview、Workspace Trust の契約確認とする。結果は `dist/runtime-gate.json` に出力する。

## 自動検証

```powershell
npm test
```

## 手動検証

`docs/manual-test.md` に Extension Development Host と Image2.0 連携の確認手順を残す。

## Issue backlog

`TODO.md` の未完了継続候補は `Issues/README.md` から local Issue として追跡する。closed alpha の QCDS は Issue-001 と Issue-002 を scope-out の close 判断として扱い、残る blocked follow-up は Issue-003 の公開 gate に限定する。prerelease 昇格時に Issue status と release checklist を同期する。

Issue-0004 は API 直呼びなしの Codex handoff 前提として完了済みであり、Cost と Satisfaction の評価根拠に含める。

Issue-0005 は Issue-001 と Issue-002 の close 判断として完了済みであり、Quality、Cost、Delivery の評価根拠に含める。

Issue-0006 は参照画像の Prompt Studio プレビューとして完了済みであり、Quality と Satisfaction の評価根拠に含める。

Issue-0007 は画像認識を再導入しない安全な画像特徴概要として完了済みであり、Quality と Satisfaction の評価根拠に含める。
