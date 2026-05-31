# Generated Image Prompt

`Generated Image Prompt` は、Tripo3Dで使う前面・背面・左面・右面のキャラクター画像を、Codex / ChatGPT Image2.0 で生成するためのプロンプト作成支援 VS Code 拡張です。

## 目的

- 参照キャラクター画像とユーザー指示を読み込み、4面生成用の prompt pack を作成する。
- 参照画像を Prompt Studio 上で確認し、形式、寸法、構図、読み込み状態、指示欄に基づく特徴概要を表示する。
- 生成時に重視する要素と排除する要素を選べるようにする。
- 背景、文字、透視、影、余計な小物など、Tripo3Dの資料画像に不要な要素を既定で除外する。
- 生成後の4画像を読み込み、向き、背景排除、スケール、姿勢差、左右整合をレビューする。

## MVP の範囲

この closed alpha では、OpenAI API や ChatGPT へ直接画像生成リクエストは送りません。拡張は prompt pack を作成してクリップボードまたは `.tripo-image-prompt` に保存します。Image2.0 の実行はユーザーの VS Code Codex 環境または Image2.0 側への handoff とし、生成した4画像を VS Code に読み戻してレビューします。

## 主なコマンド

- `Generated Image Prompt: Prompt Studioを開く`
- `Generated Image Prompt: 参照画像を読み込む`
- `Generated Image Prompt: 4面プロンプトを生成`
- `Generated Image Prompt: プロンプトをコピー`
- `Generated Image Prompt: 生成済み4面画像を読み込む`
- `Generated Image Prompt: レビューを開く`
- `Generated Image Prompt: セッションを書き出す`

## 使い方

1. VS Code で任意のワークスペースを開く。
2. Activity Bar の `Tripo Prompt` を開く。
3. `参照画像を読み込む` でキャラクター画像を登録する。
4. `Prompt Studioを開く` で参照画像プレビューと画像特徴概要を確認する。
5. キャラクター指示、重視要素、禁止事項を調整する。
6. `4面プロンプトを生成` または Studio の生成操作で prompt pack を作る。
7. `プロンプトをコピー` して Image2.0 側で前面・背面・左面・右面を生成する。
8. `生成済み4面画像を読み込む` で4画像を登録する。
9. `レビューを開く` で欠落や整合性を確認する。

## 開発

```powershell
npm test
```

検証では Node.js の単体テスト、VS Code extension manifest の契約確認、文字化け検査、QCDS 検査、docs ZIP 作成、closed alpha guard を実行します。

## 参照した公式情報

- OpenAI latest model guidance: https://developers.openai.com/api/docs/guides/latest-model
- OpenAI prompt guidance: https://developers.openai.com/api/docs/guides/prompt-guidance?model=gpt-5.5
- Codex AGENTS.md: https://developers.openai.com/codex/guides/agents-md
- Codex Skills: https://developers.openai.com/codex/skills
- VS Code activation events: https://code.visualstudio.com/api/references/activation-events
- VS Code Tree View API: https://code.visualstudio.com/api/extension-guides/tree-view
- VS Code Webview API: https://code.visualstudio.com/api/extension-guides/webview
- VS Code Workspace Trust: https://code.visualstudio.com/api/extension-guides/workspace-trust
