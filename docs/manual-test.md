# 手動テスト手順

## 前提

- VS Code 1.92 以上。
- このリポジトリを VS Code で開く。
- `npm test` が通っている。
- Workspace Trust を有効にした状態と Restricted Mode の両方を確認する。

## Extension Host 起動

1. VS Code で `F5` を実行し、Extension Development Host を起動する。
2. Command Palette で `Generated Image Prompt: Prompt Studioを開く` を実行する。
3. Prompt Studio が開き、参照画像、生成済み4面画像、キャラクター指示、重視要素、禁止事項、4面プロンプト、レビューが表示されることを確認する。

## 代表シナリオ

1. `Generated Image Prompt: 参照画像を読み込む` を実行し、PNG または JPG を1件以上選択する。
2. Prompt Studio の参照画像パネルにプレビュー、画像特徴概要、形式、寸法、読み込み状態が表示されることを確認する。
3. Prompt Studio を閉じて再度開き、既存セッションの参照画像プレビューと概要が復元されることを確認する。
4. Prompt Studio でキャラクター指示を入力する。
5. 背景、文字、影、パース、切れ、ポーズ差、余計な小物、スケール差の禁止事項が既定で選択されていることを確認する。
6. `4面プロンプト生成` を実行する。
7. `.tripo-image-prompt/session.json` と `.tripo-image-prompt/prompt-pack.md` が作成されることを確認する。
8. `プロンプトをコピー` を実行し、クリップボードに4面 prompt pack が入ることを確認する。
9. Image2.0 側で前面、背面、左面、右面を生成する。
10. 生成ファイル名に `front`、`back`、`left`、`right` を含めて保存する。
11. `生成済み4面画像を読み込む` を実行し、4枚を選択する。
12. `レビューを開く` で4面登録が pass になり、背景、スケール、左右整合の確認項目が表示されることを確認する。

## Workspace Trust

1. 未信頼ワークスペースで Extension Development Host を開く。
2. Prompt Studio の閲覧とコピーができることを確認する。
3. 参照画像登録、生成済み画像登録、保存、書き出しが Workspace Trust を要求することを確認する。

## 未実施項目

- 実際の Image2.0 画像生成品質は手動評価対象であり、自動テストでは代替しない。
- Image2.0 / Responses API 直接呼び出しは現行範囲外であり、[Issue-001](../Issues/001-openai-api-direct-generation.md) で close 済み。
- 参照画像の自動要素抽出は現行範囲外であり、[Issue-002](../Issues/002-reference-image-vision-extraction.md) で close 済み。
- Marketplace 公開、VSIX 署名、GitHub Release 作成は [Issue-003](../Issues/003-vsix-marketplace-github-release.md) で blocked とする。
