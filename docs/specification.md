# 機能仕様

## セッション

セッションは `.tripo-image-prompt/session.json` に保存する。保存対象は次の情報である。

- 参照画像パス
- 生成済み4面画像パス
- ユーザー指示
- 重視要素
- 禁止事項
- 生成済み prompt pack
- 更新日時

## Prompt Studio

Webview で次を表示する。

- 参照画像の一覧
- 参照画像のプレビュー
- 参照画像の特徴概要
- ユーザー指示の入力欄
- 重視要素のチェックボックス
- 禁止事項のチェックボックス
- 前面、背面、左面、右面の生成プロンプト
- レビューの不足項目

## 既定の重視要素

- silhouette
- face-and-head
- costume
- color-palette
- body-proportions
- materials
- signature-accessories

## 既定の禁止事項

- background
- text-or-watermark
- dramatic-lighting
- cast-shadow
- perspective-distortion
- cropped-body
- pose-variation-between-views
- extra-limbs-or-props
- inconsistent-scale

## 生成プロンプト

prompt pack の共有プロンプトは4面全体の意図を説明する。前面、背面、左面、右面それぞれの実行プロンプトは、外部生成側が4面コラージュを作らないよう、単体ビュー1枚の生成目的から始める。

各視点のプロンプトは次の構成にする。

1. outcome-first の短い目的文。
2. 単体の orthographic model-sheet view として生成する指定。
3. 参照画像を視覚的根拠として扱う指定。
4. ユーザー指示。
5. 重視要素。
6. 禁止事項。
7. Tripo3D 向けの4面整合ルール。
8. 視点ごとの方向指定。

## Image2.0 handoff

1. 拡張は前面、背面、左面、右面の prompt pack を生成する。
2. ユーザーは prompt pack をコピーし、VS Code Codex 環境または Image2.0 側で画像生成を実行する。
3. 拡張は OpenAI API へ prompt、参照画像、生成リクエストを直接送信しない。
4. 拡張は APIキー入力、API課金確認、OpenAI API client 設定を持たない。
5. ユーザーは生成済み4画像をファイルとして保存し、拡張へ読み戻す。

## レビュー

レビューは自動採点ではなく、次の観点を確認するチェックリストを出す。

- 4視点がそろっている。
- 背景が無地または透過相当である。
- 身体全体が切れていない。
- スケールと姿勢が一致している。
- 左右面で装備や衣装の前後関係が破綻していない。
- 文字、透かし、余計な影がない。

## 参照画像表示

参照画像は実ファイルをコピーせず、セッションに保存されたパスを元に Prompt Studio で表示する。Webview ではローカル画像を data URI として埋め込み、ワークスペース外の参照画像でもプレビューできるようにする。画像が存在しない、読み込めない、またはプレビュー化できない場合は、ファイル名、状態、取得できたメタデータを表示し、レイアウトを壊さない。

参照画像の特徴概要は、画像認識モデルによる自動抽出ではない。表示対象は次に限定する。

- 参照画像の件数
- 画像形式
- 寸法
- 縦長、横長、正方形に近い構図
- 読み込み状態
- ユーザー指示と重視要素に基づく注意点

## Workspace Trust

Restricted Mode では次の操作を制限する。

- 参照画像の登録
- 生成済み画像の登録
- セッション保存
- ファイル書き出し

Prompt Studio の閲覧、既存 prompt pack のコピーは許可する。

## 後続仕様ゲート

直接 API 呼び出しと参照画像の自動要素抽出は現行範囲から外し、[Issue-001](../Issues/001-openai-api-direct-generation.md) と [Issue-002](../Issues/002-reference-image-vision-extraction.md) で close 済みとする。将来追加する場合は新しい承認済み Issue を作り、APIキー保管、課金確認、送信画像同意、ログ抑制、retry 制御、モデル選定、評価データ、編集可能な抽出結果を仕様化してから実装する。
