# Issue-003: VSIX / Marketplace / GitHub Release

- Priority: P3
- Status: blocked
- Phase: 06-release
- Source: [TODO.md](../TODO.md)
- Created: 2026-05-31

## Summary

closed alpha の手動確認後に、VSIX 署名、Marketplace 公開、GitHub Release 作成を実施する。現時点では release docs と docs ZIP までを closed alpha 成果物とする。

## Blocked Reason

Extension Development Host の代表シナリオ、実 Image2.0 生成と Review、VSIX 作成とインストール確認が未完了。Marketplace publisher token、署名手順、GitHub Release asset 添付権限も未確認。

## Next Action

`docs/manual-test.md` と `docs/release-checklist.md` の prerelease 手動作業を完了し、公開対象 tag、VSIX asset、release notes、公開資格情報を確認する。

## Acceptance Criteria

- [ ] Extension Development Host で代表シナリオを完了する。
- [ ] 実 Image2.0 生成で前面、背面、左面、右面を作り、Review 手順を確認する。
- [ ] VSIX を作成し、別環境または clean profile へインストールできることを確認する。
- [ ] VSIX 署名または署名しない理由を release evidence に記録する。
- [ ] Marketplace publisher、token、公開対象 README、license、icon、version を確認する。
- [ ] GitHub Release 本文に `docs/releases/<tag>.md` を使い、docs ZIP と VSIX を asset として添付する。
- [ ] 公開後の rollback または unpublish 手順を記録する。

## Closed Alpha Checks

- [x] `docs/releases/v0.1.0-alpha.0.md` がある。
- [x] `docs/release-checklist.md` が prerelease 前の手動作業を列挙している。
- [x] closed alpha guard は docs ZIP、runtime gate、QCDS result を必須にしている。

## Codex Sessions

- 2026-05-31T10:30:17.692Z `codex-session-20260531103017-bt8gdo` - All Work Items (VS Code Codex handoff); access=danger-full-access; model=gpt-5.5; intelligence=xhigh; [prompt](c:/Users/gkkjh/AppData/Roaming/Code/User/workspaceStorage/23ff71ce3c4cad0814f41e70b0f99529/sunmax0731.codex-friendly-project-starter/first-prompt-20260531T103017Z.md)
- 2026-05-31T11:19:08.790Z `codex-session-20260531111908-sqb251` - All Work Items (VS Code Codex handoff); access=danger-full-access; model=gpt-5.5; intelligence=xhigh; [prompt](c:/Users/gkkjh/AppData/Roaming/Code/User/workspaceStorage/23ff71ce3c4cad0814f41e70b0f99529/sunmax0731.codex-friendly-project-starter/first-prompt-20260531T111908Z.md)
