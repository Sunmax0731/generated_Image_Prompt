"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const extensionSource = fs.readFileSync(path.join(root, "extension.js"), "utf8");

const requiredCommands = [
  "generated-image-prompt.openStudio",
  "generated-image-prompt.importReferenceImages",
  "generated-image-prompt.generatePromptPack",
  "generated-image-prompt.copyPromptPack",
  "generated-image-prompt.importGeneratedViews",
  "generated-image-prompt.openReview",
  "generated-image-prompt.exportSession"
];

const checks = [];

function check(id, passed, detail) {
  checks.push({ id, passed: Boolean(passed), detail });
}

const contributedCommands = new Set((pkg.contributes.commands || []).map((item) => item.command));
for (const command of requiredCommands) {
  check(`command:${command}`, contributedCommands.has(command), "Command Palette contribution exists.");
  check(`activation:${command}`, (pkg.activationEvents || []).includes(`onCommand:${command}`), "Command activation event exists.");
  check(`registration:${command}`, extensionSource.includes(command), "Command is registered or invoked in extension source.");
}

check("tree-view:container", pkg.contributes.viewsContainers.activitybar.some((item) => item.id === "generated-image-prompt"), "Activity Bar container exists.");
check("tree-view:view", pkg.contributes.views["generated-image-prompt"].some((item) => item.id === "generatedImagePromptWorkflow"), "Workflow Tree View exists.");
check("tree-view:activation", pkg.activationEvents.includes("onView:generatedImagePromptWorkflow"), "Tree View activation event exists.");
check("tree-view:provider", /registerTreeDataProvider\(VIEW_ID/.test(extensionSource), "TreeDataProvider is registered.");
check("webview:create", /createWebviewPanel/.test(extensionSource), "Webview panel is created.");
check("webview:csp", /Content-Security-Policy/.test(extensionSource), "Webview has CSP.");
check("webview:message", /onDidReceiveMessage/.test(extensionSource), "Webview receives messages.");
check("workspace-trust:manifest", pkg.capabilities && pkg.capabilities.untrustedWorkspaces && pkg.capabilities.untrustedWorkspaces.supported === "limited", "Manifest declares limited Workspace Trust.");
check("workspace-trust:runtime", /workspace\.isTrusted/.test(extensionSource), "Runtime checks workspace.isTrusted.");
check("workspace-trust:event", /onDidGrantWorkspaceTrust/.test(extensionSource), "Runtime listens for trust grant.");

const result = {
  generatedAt: new Date().toISOString(),
  target: "VS Code extension platform runtime gate",
  passed: checks.every((item) => item.passed),
  checks
};

fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, "runtime-gate.json"), `${JSON.stringify(result, null, 2)}\n`, "utf8");

if (!result.passed) {
  console.error(JSON.stringify(result, null, 2));
  process.exit(1);
}

console.log(`platform-runtime-gate: PASS (${checks.length} checks)`);

