# 評価基準

## Quality

- activation、command、Tree View、webview、Workspace Trust の契約が満たされている。
- prompt pack が4視点を必ず含む。
- 背景排除と禁止事項が既定で反映される。
- 文字化け検査が通る。

## Cost

- 外部 API を直接呼ばず、closed alpha の運用費を増やさない。
- 依存パッケージを追加せず、Node.js 標準機能で検証できる。

## Delivery

- `npm test` で代表検証をまとめて実行できる。
- docs ZIP が再生成できる。
- 手動テストの残作業が明示されている。

## Satisfaction

- VS Code 内でプロンプト作成からレビューまで進行できる。
- Tripo3D 向けに不要な背景や視点差を初期設定で抑えられる。
- Image2.0 直接生成が未実装であることが UI と docs の境界で明確になっている。

