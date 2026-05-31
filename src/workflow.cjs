"use strict";

const path = require("node:path");

const VIEW_KEYS = ["front", "back", "left", "right"];

const VIEW_SPECS = {
  front: {
    label: "Front",
    japaneseLabel: "前面",
    camera: "front orthographic camera, character facing directly forward",
    constraint: "show the exact front silhouette, face, chest, belt, front hair, and front costume details"
  },
  back: {
    label: "Back",
    japaneseLabel: "背面",
    camera: "back orthographic camera, character facing directly away from the viewer",
    constraint: "show the exact rear silhouette, back hair, back clothing seams, rear accessories, and heel/back footwear details"
  },
  left: {
    label: "Left",
    japaneseLabel: "左面",
    camera: "left side orthographic camera, character profile facing screen right",
    constraint: "show the left profile with clear side silhouette, arm placement, side hair volume, side costume layers, and footwear thickness"
  },
  right: {
    label: "Right",
    japaneseLabel: "右面",
    camera: "right side orthographic camera, character profile facing screen left",
    constraint: "show the right profile with mirrored scale, side costume continuity, asymmetric accessories, and footwear thickness"
  }
};

const DEFAULT_PRIORITIES = [
  {
    id: "silhouette",
    label: "Silhouette",
    detail: "頭部、髪、肩幅、腰、脚、足先までの外形を優先する。",
    prompt: "Preserve the full-body silhouette from head, hair, shoulders, waist, legs, and feet."
  },
  {
    id: "face-and-head",
    label: "Face and head",
    detail: "顔、髪型、頭部装飾の印象を優先する。",
    prompt: "Preserve the face, hairstyle, bangs, head shape, and head accessories."
  },
  {
    id: "costume",
    label: "Costume",
    detail: "衣装の形状、重なり、前後左右のつながりを優先する。",
    prompt: "Preserve costume shapes, layer order, seams, straps, hems, and view-to-view continuity."
  },
  {
    id: "color-palette",
    label: "Color palette",
    detail: "主要色、差し色、明度差を優先する。",
    prompt: "Preserve the exact color palette, accent colors, value contrast, and material color separation."
  },
  {
    id: "body-proportions",
    label: "Body proportions",
    detail: "頭身、肩幅、手足の長さ、靴の大きさを優先する。",
    prompt: "Preserve body proportions, head-to-body ratio, shoulder width, limb length, and footwear scale."
  },
  {
    id: "materials",
    label: "Materials",
    detail: "布、革、金属、透明素材などの質感を優先する。",
    prompt: "Preserve material cues such as fabric, leather, metal, translucent parts, matte surfaces, and gloss only where needed."
  },
  {
    id: "signature-accessories",
    label: "Signature accessories",
    detail: "キャラクター固有の小物や装備を優先する。",
    prompt: "Preserve signature accessories, props attached to the body, badges, ribbons, armor pieces, and asymmetric details."
  }
];

const DEFAULT_EXCLUSIONS = [
  {
    id: "background",
    label: "Background",
    detail: "背景、床、風景、装飾を入れない。",
    prompt: "No background scenery, no floor, no props outside the character, no environment."
  },
  {
    id: "text-or-watermark",
    label: "Text or watermark",
    detail: "文字、ロゴ、透かし、署名を入れない。",
    prompt: "No text, captions, watermark, logo, signature, UI, or label."
  },
  {
    id: "dramatic-lighting",
    label: "Dramatic lighting",
    detail: "強い演出照明や色付きライトを避ける。",
    prompt: "No dramatic lighting, colored rim light, cinematic contrast, or mood lighting."
  },
  {
    id: "cast-shadow",
    label: "Cast shadow",
    detail: "床影や強い接地影を避ける。",
    prompt: "No cast shadow, heavy contact shadow, reflective floor, or ground plane."
  },
  {
    id: "perspective-distortion",
    label: "Perspective distortion",
    detail: "パース誇張、魚眼、斜めカメラを避ける。",
    prompt: "No perspective distortion, fisheye lens, angled camera, three-quarter view, or foreshortening."
  },
  {
    id: "cropped-body",
    label: "Cropped body",
    detail: "頭、手、足、衣装端を切らない。",
    prompt: "Do not crop the head, hands, feet, hair tips, accessories, or clothing edges."
  },
  {
    id: "pose-variation-between-views",
    label: "Pose variation between views",
    detail: "視点ごとのポーズ差を避ける。",
    prompt: "No pose changes between views; keep identical neutral stance, limb placement, scale, and body height."
  },
  {
    id: "extra-limbs-or-props",
    label: "Extra limbs or props",
    detail: "余計な腕、脚、装備、小物を追加しない。",
    prompt: "No extra limbs, duplicate hands, extra props, unrelated weapons, added wings, or invented costume parts."
  },
  {
    id: "inconsistent-scale",
    label: "Inconsistent scale",
    detail: "4面のサイズ差や位置ずれを避ける。",
    prompt: "No inconsistent scale, height drift, camera zoom changes, or off-center framing."
  }
];

const DEFAULT_GENERATION_RULES = [
  "Create a clean character turnaround reference for Tripo3D.",
  "Use a neutral A-pose unless the user explicitly requests another neutral stance.",
  "Use the same character, same scale, same proportions, same outfit, same expression, and same body alignment across all four views.",
  "Use orthographic model-sheet framing with the full body centered and visible from hair tips to feet.",
  "Use a plain white background by default, or transparent background if the generator supports it.",
  "Do not invent details that are not visible in the reference images or described by the user."
];

function createDefaultSession(overrides = {}) {
  return normalizeSession({
    referenceImages: [],
    generatedViews: {},
    instructions: "",
    priorities: DEFAULT_PRIORITIES.map((item) => item.id),
    exclusions: DEFAULT_EXCLUSIONS.map((item) => item.id),
    promptPack: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides
  });
}

function normalizeSession(input = {}) {
  const generatedViews = {};
  for (const key of VIEW_KEYS) {
    generatedViews[key] = toStringOrEmpty(input.generatedViews && input.generatedViews[key]);
  }

  return {
    referenceImages: normalizePathList(input.referenceImages),
    generatedViews,
    instructions: toStringOrEmpty(input.instructions),
    priorities: normalizeChoiceIds(input.priorities, DEFAULT_PRIORITIES),
    exclusions: normalizeChoiceIds(input.exclusions, DEFAULT_EXCLUSIONS),
    promptPack: input.promptPack || null,
    createdAt: toStringOrEmpty(input.createdAt) || new Date().toISOString(),
    updatedAt: toStringOrEmpty(input.updatedAt) || new Date().toISOString()
  };
}

function normalizePathList(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  const seen = new Set();
  const result = [];
  for (const item of value) {
    const text = toStringOrEmpty(item);
    if (text && !seen.has(text)) {
      seen.add(text);
      result.push(text);
    }
  }
  return result;
}

function normalizeChoiceIds(value, defaults) {
  const allowed = new Set(defaults.map((item) => item.id));
  if (!Array.isArray(value)) {
    return defaults.map((item) => item.id);
  }
  const result = value.map(toStringOrEmpty).filter((item) => allowed.has(item));
  return Array.from(new Set(result));
}

function buildPromptPack(input = {}, options = {}) {
  const session = normalizeSession(input);
  const createdAt = options.now || new Date().toISOString();
  const sharedPrompt = buildSharedPrompt(session);
  const viewPrompts = {};

  for (const key of VIEW_KEYS) {
    viewPrompts[key] = buildViewPrompt(key, session, sharedPrompt);
  }

  const warnings = [];
  if (session.referenceImages.length === 0) {
    warnings.push("参照画像が未登録です。画像に基づく固有要素はユーザー指示で補ってください。");
  }
  if (!session.instructions.trim()) {
    warnings.push("ユーザー指示が未入力です。キャラクター固有の特徴を追加してください。");
  }

  return {
    title: "Tripo3D four-view Image2 prompt pack",
    modelProfile: "gpt-5.5",
    createdAt,
    referenceImages: session.referenceImages,
    priorities: selectedChoices(session.priorities, DEFAULT_PRIORITIES),
    exclusions: selectedChoices(session.exclusions, DEFAULT_EXCLUSIONS),
    sharedPrompt,
    viewPrompts,
    reviewChecklist: assessReview({ ...session, promptPack: { viewPrompts } }),
    warnings
  };
}

function buildSharedPrompt(session) {
  const imageNames = session.referenceImages.map((item) => path.basename(item)).join(", ") || "provided reference image(s)";
  const priorities = selectedChoices(session.priorities, DEFAULT_PRIORITIES);
  const exclusions = selectedChoices(session.exclusions, DEFAULT_EXCLUSIONS);
  const instruction = session.instructions.trim() || "No additional user instruction was provided; rely on the visible reference image features.";

  return [
    "Create a four-view character turnaround image prompt for Tripo3D 3D generation.",
    `Use ${imageNames} as the visual ground truth for the character.`,
    `User instruction: ${instruction}`,
    "Priority elements:",
    ...priorities.map((item) => `- ${item.prompt}`),
    "Default generation rules:",
    ...DEFAULT_GENERATION_RULES.map((item) => `- ${item}`),
    "Negative requirements:",
    ...exclusions.map((item) => `- ${item.prompt}`)
  ].join("\n");
}

function buildViewPrompt(viewKey, session, sharedPrompt) {
  const spec = VIEW_SPECS[viewKey];
  if (!spec) {
    throw new Error(`Unknown view key: ${viewKey}`);
  }
  return [
    `Outcome: Generate the ${spec.label.toLowerCase()} view only for a Tripo3D character turnaround.`,
    sharedPrompt,
    "View-specific requirement:",
    `- ${spec.camera}.`,
    `- ${spec.constraint}.`,
    "- Keep this image as a single isolated character model-sheet view, not a collage.",
    "- Match the exact vertical scale and center position used by the other three views.",
    "Output style: clean production reference image, neutral lighting, full body, plain background, no text."
  ].join("\n");
}

function selectedChoices(ids, catalog) {
  const wanted = new Set(ids);
  return catalog.filter((item) => wanted.has(item.id));
}

function assessReview(input = {}) {
  const session = normalizeSession(input);
  const generatedCount = VIEW_KEYS.filter((key) => Boolean(session.generatedViews[key])).length;
  const promptCount = input.promptPack && input.promptPack.viewPrompts
    ? VIEW_KEYS.filter((key) => Boolean(input.promptPack.viewPrompts[key])).length
    : 0;

  return [
    checklistItem("reference-images", session.referenceImages.length > 0, `${session.referenceImages.length}件の参照画像`),
    checklistItem("user-instructions", Boolean(session.instructions.trim()), "キャラクター指示の入力"),
    checklistItem("four-prompts", promptCount === 4, `${promptCount}/4件の4面プロンプト`),
    checklistItem("generated-views", generatedCount === 4, `${generatedCount}/4件の生成済み画像`),
    reviewItem("background-policy", "背景、床、風景、文字、透かしがないことを確認する。"),
    reviewItem("scale-and-pose", "4面の身長、足位置、中心線、ポーズが一致していることを確認する。"),
    reviewItem("left-right-continuity", "左右面で衣装レイヤー、装備、髪の前後関係が破綻していないことを確認する。")
  ];
}

function checklistItem(id, passed, detail) {
  return {
    id,
    status: passed ? "pass" : "missing",
    detail
  };
}

function reviewItem(id, detail) {
  return {
    id,
    status: "review",
    detail
  };
}

function inferGeneratedViewAssignments(filePaths) {
  const assignments = {};
  const remaining = [];
  const patterns = {
    front: /(^|[-_\s])(front|mae|zenmen|前面)([-_\s.]|$)/i,
    back: /(^|[-_\s])(back|rear|ushiro|haimen|背面)([-_\s.]|$)/i,
    left: /(^|[-_\s])(left|hidari|左面)([-_\s.]|$)/i,
    right: /(^|[-_\s])(right|migi|右面)([-_\s.]|$)/i
  };

  for (const filePath of normalizePathList(filePaths)) {
    const name = path.basename(filePath);
    const key = VIEW_KEYS.find((candidate) => patterns[candidate].test(name));
    if (key && !assignments[key]) {
      assignments[key] = filePath;
    } else {
      remaining.push(filePath);
    }
  }

  for (const key of VIEW_KEYS) {
    if (!assignments[key] && remaining.length) {
      assignments[key] = remaining.shift();
    }
  }

  return assignments;
}

function formatPromptPackMarkdown(pack) {
  const lines = [
    "# Tripo3D Four-View Prompt Pack",
    "",
    `- Created: ${pack.createdAt}`,
    `- Model profile: ${pack.modelProfile}`,
    "",
    "## Warnings",
    ""
  ];

  if (pack.warnings.length) {
    for (const warning of pack.warnings) {
      lines.push(`- ${warning}`);
    }
  } else {
    lines.push("- なし");
  }

  lines.push("", "## Shared Prompt", "", "```text", pack.sharedPrompt, "```", "");

  for (const key of VIEW_KEYS) {
    lines.push(`## ${VIEW_SPECS[key].japaneseLabel} / ${VIEW_SPECS[key].label}`, "", "```text", pack.viewPrompts[key], "```", "");
  }

  lines.push("## Review Checklist", "");
  for (const item of pack.reviewChecklist) {
    lines.push(`- [${item.status === "pass" ? "x" : " "}] ${item.id}: ${item.detail}`);
  }

  return lines.join("\n");
}

function toStringOrEmpty(value) {
  return typeof value === "string" ? value.trim() : "";
}

module.exports = {
  VIEW_KEYS,
  VIEW_SPECS,
  DEFAULT_PRIORITIES,
  DEFAULT_EXCLUSIONS,
  DEFAULT_GENERATION_RULES,
  createDefaultSession,
  normalizeSession,
  buildPromptPack,
  buildViewPrompt,
  assessReview,
  inferGeneratedViewAssignments,
  formatPromptPackMarkdown
};

