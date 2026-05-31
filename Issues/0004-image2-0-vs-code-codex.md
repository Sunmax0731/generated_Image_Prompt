# Image2.0をVS Code Codex環境で実行する

- Status: done
- Priority: P2
- Type: feature
- Source: local
- Draft source: codex-cli
- Phase: 02-specification
- Created: 2026-05-31
- QCDS: Cost, Satisfaction

## Context

Image2.0はOpenAI APIを直接利用せず、VS Code上のCodex環境を利用する。利用者自身の環境で動作する前提のため、APIキー管理やAPI課金への対応は対象外とする。

## Acceptance Criteria

- [x] Image2.0の実行方式がVS Code Codex環境を利用する前提で整理されている
- [x] 実装にOpenAI APIの直接呼び出しやAPIキー必須の処理が含まれていない
- [x] 課金考慮が不要である前提が設定または説明上で矛盾なく扱われている

## Resolution

closed alpha の Image2.0 実行方式は、拡張が prompt pack を作り、ユーザーが VS Code Codex 環境または Image2.0 側へ貼り付け、生成した4面画像を拡張へ読み戻す handoff として整理した。拡張は OpenAI API の直接呼び出し、APIキー入力、API課金確認を実装しない。

## Evidence

- [README.md](../README.md): MVP 範囲に Codex handoff と API 直呼びなしを明記。
- [docs/requirements.md](../docs/requirements.md): Image2.0 実行前提と費用境界を追加。
- [docs/specification.md](../docs/specification.md): Image2.0 handoff 手順と禁止事項を追加。
- [docs/architecture.md](../docs/architecture.md): extension runtime に API client を持たない境界を追加。
- [tests/package-contract.test.cjs](../tests/package-contract.test.cjs): APIキー設定と OpenAI SDK/fetch 直呼びがないことを検証。

## Notes

- Issue-001 は、API 直接呼び出しを現行範囲に含めない close 判断として完了した。将来直接生成を追加する場合は新しい承認済み Issue を作る。
