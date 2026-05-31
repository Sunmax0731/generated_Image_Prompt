"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const {
  VIEW_KEYS,
  DEFAULT_EXCLUSIONS,
  createDefaultSession,
  buildPromptPack,
  assessReview,
  inferGeneratedViewAssignments,
  formatPromptPackMarkdown
} = require("../src/workflow.cjs");

test("default session selects background exclusion for Tripo3D material images", () => {
  const session = createDefaultSession();
  assert.equal(VIEW_KEYS.length, 4);
  assert.ok(session.exclusions.includes("background"));
  assert.ok(DEFAULT_EXCLUSIONS.some((item) => item.id === "background"));
});

test("buildPromptPack returns four orientation-specific prompts", () => {
  const session = createDefaultSession({
    referenceImages: ["D:\\AI\\samples\\character-front.png"],
    instructions: "小柄な魔法使い。大きな帽子、青いローブ、金色の留め具を重視する。"
  });
  const pack = buildPromptPack(session, { now: "2026-05-31T00:00:00.000Z" });

  assert.equal(Object.keys(pack.viewPrompts).length, 4);
  assert.match(pack.viewPrompts.front, /front orthographic camera/);
  assert.match(pack.viewPrompts.back, /back orthographic camera/);
  assert.match(pack.viewPrompts.left, /left side orthographic camera/);
  assert.match(pack.viewPrompts.right, /right side orthographic camera/);
  assert.match(pack.sharedPrompt, /No background scenery/);
  assert.equal(pack.warnings.length, 0);
});

test("buildPromptPack warns when no reference image or instruction is present", () => {
  const pack = buildPromptPack(createDefaultSession({ referenceImages: [], instructions: "" }));
  assert.equal(pack.warnings.length, 2);
  assert.match(pack.warnings.join("\n"), /参照画像/);
  assert.match(pack.warnings.join("\n"), /ユーザー指示/);
});

test("review checklist tracks generated four-view image completion", () => {
  const session = createDefaultSession({
    instructions: "赤いジャケットを維持する。",
    referenceImages: ["ref.png"],
    generatedViews: {
      front: "front.png",
      back: "back.png",
      left: "left.png",
      right: "right.png"
    },
    promptPack: {
      viewPrompts: {
        front: "front prompt",
        back: "back prompt",
        left: "left prompt",
        right: "right prompt"
      }
    }
  });
  const checklist = assessReview(session);
  assert.equal(checklist.find((item) => item.id === "generated-views").status, "pass");
  assert.equal(checklist.find((item) => item.id === "four-prompts").status, "pass");
});

test("inferGeneratedViewAssignments maps common file names to Tripo3D views", () => {
  const result = inferGeneratedViewAssignments([
    "hero_front.png",
    "hero_back.png",
    "hero_left.png",
    "hero_right.png"
  ]);
  assert.equal(result.front, "hero_front.png");
  assert.equal(result.back, "hero_back.png");
  assert.equal(result.left, "hero_left.png");
  assert.equal(result.right, "hero_right.png");
});

test("formatPromptPackMarkdown contains all four view sections", () => {
  const pack = buildPromptPack(createDefaultSession({
    referenceImages: ["ref.png"],
    instructions: "白い手袋と黒いブーツを維持する。"
  }));
  const markdown = formatPromptPackMarkdown(pack);
  assert.match(markdown, /## 前面 \/ Front/);
  assert.match(markdown, /## 背面 \/ Back/);
  assert.match(markdown, /## 左面 \/ Left/);
  assert.match(markdown, /## 右面 \/ Right/);
});

