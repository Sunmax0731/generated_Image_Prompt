# 導入手順

## 開発環境

1. `D:\AI\VSCodeExtension\generated_Image_Prompt` を VS Code で開く。
2. Node.js 24 以上を使う。
3. 次の検証を実行する。

```powershell
npm test
```

4. VS Code で `F5` を実行し、Extension Development Host を起動する。

## VSIX 化する場合

closed alpha の範囲では VSIX 作成を必須にしていない。VSIX を作る場合は、公開前に `vsce` の導入先が `E:\DevEnv` 以下であることを確認し、`C:\` へグローバルツールを追加しない。

## 保存先

拡張が作成する作業ファイルは、開いているワークスペース直下の `.tripo-image-prompt` に保存される。

- `session.json`
- `prompt-pack.md`

参照画像と生成済み画像はコピーせず、選択されたファイルパスをセッションに保存する。

