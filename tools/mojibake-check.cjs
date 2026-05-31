"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const forbiddenCodePoints = [0x7e67, 0x90e2, 0x9aeb, 0xfffd];
const forbiddenFragments = forbiddenCodePoints.map((codePoint) => String.fromCodePoint(codePoint));
const textExtensions = new Set([
  ".md",
  ".json",
  ".js",
  ".cjs",
  ".mjs",
  ".ps1",
  ".html",
  ".css",
  ".svg",
  ".txt"
]);
const ignoredDirs = new Set([".git", "node_modules", "dist"]);
const failures = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignoredDirs.has(entry.name)) {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
      continue;
    }
    if (!textExtensions.has(path.extname(entry.name))) {
      continue;
    }
    checkFile(fullPath);
  }
}

function checkFile(filePath) {
  const text = fs.readFileSync(filePath, "utf8");
  for (const fragment of forbiddenFragments) {
    if (text.includes(fragment)) {
      failures.push(`${relative(filePath)} contains forbidden code point U+${fragment.codePointAt(0).toString(16).toUpperCase()}`);
    }
  }
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    const allowedControl = code === 0x09 || code === 0x0a || code === 0x0d;
    if (code < 0x20 && !allowedControl) {
      failures.push(`${relative(filePath)} contains control character U+${code.toString(16).toUpperCase().padStart(4, "0")}`);
    }
  }
}

function relative(filePath) {
  return path.relative(root, filePath).replace(/\\/g, "/");
}

walk(root);

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("mojibake-check: PASS");

