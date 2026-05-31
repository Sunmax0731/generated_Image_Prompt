"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const extensionSource = fs.readFileSync(path.join(root, "extension.js"), "utf8");

test("package contributes required command palette commands", () => {
  const commands = new Set(pkg.contributes.commands.map((item) => item.command));
  for (const command of [
    "generated-image-prompt.openStudio",
    "generated-image-prompt.importReferenceImages",
    "generated-image-prompt.generatePromptPack",
    "generated-image-prompt.copyPromptPack",
    "generated-image-prompt.importGeneratedViews",
    "generated-image-prompt.openReview",
    "generated-image-prompt.exportSession"
  ]) {
    assert.ok(commands.has(command), command);
    assert.ok(pkg.activationEvents.includes(`onCommand:${command}`), command);
    assert.match(extensionSource, new RegExp(command.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
});

test("package contributes activity bar tree view", () => {
  assert.equal(pkg.contributes.viewsContainers.activitybar[0].id, "generated-image-prompt");
  assert.equal(pkg.contributes.views["generated-image-prompt"][0].id, "generatedImagePromptWorkflow");
  assert.ok(pkg.activationEvents.includes("onView:generatedImagePromptWorkflow"));
  assert.match(extensionSource, /registerTreeDataProvider\(VIEW_ID/);
});

test("workspace trust is limited and enforced in extension source", () => {
  assert.equal(pkg.capabilities.untrustedWorkspaces.supported, "limited");
  assert.match(extensionSource, /workspace\.isTrusted/);
  assert.match(extensionSource, /onDidGrantWorkspaceTrust/);
});

test("webview contract is present", () => {
  assert.match(extensionSource, /createWebviewPanel/);
  assert.match(extensionSource, /onDidReceiveMessage/);
  assert.match(extensionSource, /Content-Security-Policy/);
});

test("repository docs are present", () => {
  for (const relativePath of [
    "README.md",
    "AGENTS.md",
    "SKILL.md",
    "TODO.md",
    "Issues/README.md",
    "Issues/0004-image2-0-vs-code-codex.md",
    "Issues/0005-issue-001-close.md",
    "Issues/0006-issue.md",
    "Issues/0007-issue.md",
    "Issues/001-openai-api-direct-generation.md",
    "Issues/002-reference-image-vision-extraction.md",
    "Issues/003-vsix-marketplace-github-release.md",
    "docs/requirements.md",
    "docs/specification.md",
    "docs/architecture.md",
    "docs/manual-test.md"
  ]) {
    assert.ok(fs.existsSync(path.join(root, relativePath)), relativePath);
  }
});

test("open TODO follow-ups are linked to blocked local issues", () => {
  const todo = fs.readFileSync(path.join(root, "TODO.md"), "utf8");
  const issueFiles = ["Issues/003-vsix-marketplace-github-release.md"];

  for (const relativePath of issueFiles) {
    const issue = fs.readFileSync(path.join(root, relativePath), "utf8");
    assert.match(todo, new RegExp(relativePath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(issue, /Status: blocked/);
    assert.match(issue, /## Blocked Reason/);
    assert.match(issue, /## Next Action/);
    assert.match(issue, /## Acceptance Criteria/);
  }
});

test("closed scope decisions are recorded for direct API and vision extraction", () => {
  const todo = fs.readFileSync(path.join(root, "TODO.md"), "utf8");
  const closeIssue = fs.readFileSync(path.join(root, "Issues/0005-issue-001-close.md"), "utf8");
  const issue001 = fs.readFileSync(path.join(root, "Issues/001-openai-api-direct-generation.md"), "utf8");
  const issue002 = fs.readFileSync(path.join(root, "Issues/002-reference-image-vision-extraction.md"), "utf8");

  assert.match(todo, /\[x\].*Issues\/001-openai-api-direct-generation\.md/);
  assert.match(todo, /\[x\].*Issues\/002-reference-image-vision-extraction\.md/);
  assert.match(todo, /\[x\].*Issues\/0005-issue-001-close\.md/);
  assert.match(closeIssue, /Status: done/);
  assert.match(issue001, /Status: done/);
  assert.match(issue001, /APIキー保管、API課金確認、参照画像送信同意、API応答ログ抑制.*対象外/);
  assert.match(issue002, /Status: done/);
  assert.match(issue002, /モデル選定、評価データ、誤抽出修正 UI、画像送信同意、推論コスト.*不要/);
});

test("Image2.0 Codex handoff issue is resolved without direct API requirements", () => {
  const todo = fs.readFileSync(path.join(root, "TODO.md"), "utf8");
  const issue = fs.readFileSync(path.join(root, "Issues/0004-image2-0-vs-code-codex.md"), "utf8");
  const configKeys = Object.keys(pkg.contributes.configuration.properties || {}).join("\n");

  assert.match(todo, /\[x\].*Issues\/0004-image2-0-vs-code-codex\.md/);
  assert.match(issue, /Status: done/);
  assert.match(issue, /OpenAI API の直接呼び出し、APIキー入力、API課金確認を実装しない/);
  assert.doesNotMatch(configKeys, /apiKey|openaiApiKey|secret/i);
  assert.doesNotMatch(extensionSource, /require\(["']openai["']\)|from ["']openai["']|apiKey|responses\.create|images\.generate|fetch\(/i);
});

test("reference image preview and summary issues are resolved without vision APIs", () => {
  const todo = fs.readFileSync(path.join(root, "TODO.md"), "utf8");
  const issue006 = fs.readFileSync(path.join(root, "Issues/0006-issue.md"), "utf8");
  const issue007 = fs.readFileSync(path.join(root, "Issues/0007-issue.md"), "utf8");

  assert.match(todo, /\[x\].*Issues\/0006-issue\.md/);
  assert.match(todo, /\[x\].*Issues\/0007-issue\.md/);
  assert.match(issue006, /Status: done/);
  assert.match(issue006, /data URI/);
  assert.match(issue007, /Status: done/);
  assert.match(issue007, /画像認識モデルによる自動要素抽出は再導入しない/);
  assert.match(extensionSource, /buildReferenceImageSummary/);
  assert.match(extensionSource, /data:\$\{metadata\.mime\};base64/);
});
