# SKILL

## Description

Use this workflow when maintaining `generated_Image_Prompt`, a VS Code extension that creates Tripo3D four-view image generation prompts and review evidence.

## Workflow

1. Read `README.md`, `AGENTS.md`, and this file.
2. Review `TODO.md` before changing code or docs.
3. For requirement changes, update `docs/requirements.md` and `docs/specification.md`.
4. For UI or responsibility changes, update `docs/architecture.md`.
5. Keep prompt-building logic in `src/workflow.cjs`.
6. Keep VS Code activation, command, Tree View, webview, and Workspace Trust bindings in `extension.js`.
7. Run `npm test` before reporting completion.

## Validation

- `node --test tests/*.test.cjs`
- `node tools/platform-runtime-gate.cjs`
- `node tools/qcds-evaluate.cjs`
- `powershell -NoProfile -ExecutionPolicy Bypass -File tools/package-docs.ps1`
- `node tools/closed-alpha-guard.cjs`

## Release Notes

Closed alpha release preparation requires `docs/manual-test.md`, `docs/installation-guide.md`, `docs/user-guide.md`, `docs/release-checklist.md`, `docs/qcds-evaluation.md`, `docs/qcds-strict-metrics.json`, and `dist/generated_Image_Prompt-docs.zip`.

