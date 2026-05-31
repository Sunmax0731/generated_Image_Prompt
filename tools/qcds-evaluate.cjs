"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const allowedGrades = ["S+", "S-", "A+", "A-", "B+", "B-", "C+", "C-", "D+", "D-"];
const minimumRank = allowedGrades.indexOf("A-");
const requiredDocs = [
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
  "docs/manual-test.md",
  "docs/installation-guide.md",
  "docs/user-guide.md",
  "docs/release-checklist.md",
  "docs/competitive-benchmark.md",
  "docs/evaluation-criteria.md",
  "docs/qcds-evaluation.md",
  "docs/qcds-strict-metrics.json"
];

function fail(message) {
  console.error(message);
  process.exit(1);
}

const metricsPath = path.join(root, "docs", "qcds-strict-metrics.json");
if (!fs.existsSync(metricsPath)) {
  fail("qcds metrics file is missing");
}
const metrics = JSON.parse(fs.readFileSync(metricsPath, "utf8"));

for (const key of ["Quality", "Cost", "Delivery", "Satisfaction"]) {
  const grade = metrics.grades && metrics.grades[key];
  if (!allowedGrades.includes(grade)) {
    fail(`invalid QCDS grade for ${key}: ${grade}`);
  }
  if (allowedGrades.indexOf(grade) > minimumRank) {
    fail(`QCDS grade is below A- for ${key}: ${grade}`);
  }
}

for (const relativePath of requiredDocs) {
  if (!fs.existsSync(path.join(root, relativePath))) {
    fail(`required evidence is missing: ${relativePath}`);
  }
}

const runtimeGatePath = path.join(dist, "runtime-gate.json");
if (!fs.existsSync(runtimeGatePath)) {
  fail("runtime gate result is missing");
}
const runtimeGate = JSON.parse(fs.readFileSync(runtimeGatePath, "utf8"));
if (!runtimeGate.passed) {
  fail("runtime gate did not pass");
}

const result = {
  generatedAt: new Date().toISOString(),
  passed: true,
  grades: metrics.grades,
  requiredDocs
};
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, "qcds-result.json"), `${JSON.stringify(result, null, 2)}\n`, "utf8");
console.log("qcds-evaluate: PASS");
