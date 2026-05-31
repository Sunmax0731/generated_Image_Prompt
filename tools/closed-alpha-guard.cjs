"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const requiredFiles = [
  "dist/runtime-gate.json",
  "dist/qcds-result.json",
  "dist/generated_Image_Prompt-docs.zip",
  "Issues/README.md",
  "Issues/0004-image2-0-vs-code-codex.md",
  "Issues/0005-issue-001-close.md",
  "Issues/0006-issue.md",
  "Issues/0007-issue.md",
  "Issues/001-openai-api-direct-generation.md",
  "Issues/002-reference-image-vision-extraction.md",
  "Issues/003-vsix-marketplace-github-release.md",
  "docs/manual-test.md",
  "docs/release-checklist.md",
  "docs/releases/v0.1.0-alpha.0.md"
];
const failures = [];

for (const relativePath of requiredFiles) {
  const fullPath = path.join(root, relativePath);
  if (!fs.existsSync(fullPath)) {
    failures.push(`missing ${relativePath}`);
  }
}

if (fs.existsSync(path.join(dist, "runtime-gate.json"))) {
  const runtimeGate = JSON.parse(fs.readFileSync(path.join(dist, "runtime-gate.json"), "utf8"));
  if (!runtimeGate.passed) {
    failures.push("runtime gate failed");
  }
}

if (fs.existsSync(path.join(dist, "qcds-result.json"))) {
  const qcds = JSON.parse(fs.readFileSync(path.join(dist, "qcds-result.json"), "utf8"));
  if (!qcds.passed) {
    failures.push("QCDS result failed");
  }
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("closed-alpha-guard: PASS");
