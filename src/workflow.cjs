"use strict";

const path = require("node:path");

const VIEW_KEYS = ["front", "back", "left", "right"];
const IMAGE_FORMATS = {
  ".png": { format: "PNG", mime: "image/png" },
  ".jpg": { format: "JPEG", mime: "image/jpeg" },
  ".jpeg": { format: "JPEG", mime: "image/jpeg" },
  ".webp": { format: "WebP", mime: "image/webp" }
};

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
  const singleViewPrompt = buildSingleViewPromptContext(session);
  const viewPrompts = {};

  for (const key of VIEW_KEYS) {
    viewPrompts[key] = buildViewPrompt(key, singleViewPrompt);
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

function detectImageMetadata(buffer, filePath = "") {
  const fallback = imageFormatFromPath(filePath);
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return fallback;
  }

  const png = readPngMetadata(buffer);
  if (png) {
    return { ...fallback, ...png };
  }

  const jpeg = readJpegMetadata(buffer);
  if (jpeg) {
    return { ...fallback, ...jpeg };
  }

  const webp = readWebpMetadata(buffer);
  if (webp) {
    return { ...fallback, ...webp };
  }

  return fallback;
}

function imageFormatFromPath(filePath) {
  const format = IMAGE_FORMATS[path.extname(toStringOrEmpty(filePath)).toLowerCase()];
  return format ? { ...format, width: 0, height: 0 } : { format: "", mime: "", width: 0, height: 0 };
}

function readPngMetadata(buffer) {
  const signature = "89504e470d0a1a0a";
  if (buffer.length < 24 || buffer.subarray(0, 8).toString("hex") !== signature) {
    return null;
  }
  return {
    format: "PNG",
    mime: "image/png",
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20)
  };
}

function readJpegMetadata(buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
    return null;
  }

  let offset = 2;
  while (offset + 4 < buffer.length) {
    while (offset < buffer.length && buffer[offset] === 0xff) {
      offset += 1;
    }
    const marker = buffer[offset];
    offset += 1;
    if (marker === 0xda || marker === 0xd9) {
      break;
    }
    if (offset + 2 > buffer.length) {
      break;
    }
    const segmentLength = buffer.readUInt16BE(offset);
    if (segmentLength < 2 || offset + segmentLength > buffer.length) {
      break;
    }
    if (isJpegStartOfFrame(marker) && offset + 7 <= buffer.length) {
      return {
        format: "JPEG",
        mime: "image/jpeg",
        width: buffer.readUInt16BE(offset + 5),
        height: buffer.readUInt16BE(offset + 3)
      };
    }
    offset += segmentLength;
  }

  return { format: "JPEG", mime: "image/jpeg", width: 0, height: 0 };
}

function isJpegStartOfFrame(marker) {
  return (
    marker >= 0xc0 &&
    marker <= 0xcf &&
    ![0xc4, 0xc8, 0xcc].includes(marker)
  );
}

function readWebpMetadata(buffer) {
  if (buffer.length < 30 || buffer.subarray(0, 4).toString("ascii") !== "RIFF" || buffer.subarray(8, 12).toString("ascii") !== "WEBP") {
    return null;
  }

  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const chunkType = buffer.subarray(offset, offset + 4).toString("ascii");
    const chunkLength = buffer.readUInt32LE(offset + 4);
    const dataOffset = offset + 8;
    if (dataOffset + chunkLength > buffer.length) {
      break;
    }

    if (chunkType === "VP8X" && chunkLength >= 10) {
      return {
        format: "WebP",
        mime: "image/webp",
        width: 1 + readUInt24LE(buffer, dataOffset + 4),
        height: 1 + readUInt24LE(buffer, dataOffset + 7)
      };
    }

    if (chunkType === "VP8 " && chunkLength >= 10 && dataOffset + 10 <= buffer.length) {
      return {
        format: "WebP",
        mime: "image/webp",
        width: buffer.readUInt16LE(dataOffset + 6) & 0x3fff,
        height: buffer.readUInt16LE(dataOffset + 8) & 0x3fff
      };
    }

    if (chunkType === "VP8L" && chunkLength >= 5 && buffer[dataOffset] === 0x2f) {
      const b0 = buffer[dataOffset + 1];
      const b1 = buffer[dataOffset + 2];
      const b2 = buffer[dataOffset + 3];
      const b3 = buffer[dataOffset + 4];
      return {
        format: "WebP",
        mime: "image/webp",
        width: 1 + b0 + ((b1 & 0x3f) << 8),
        height: 1 + ((b1 & 0xc0) >> 6) + (b2 << 2) + ((b3 & 0x0f) << 10)
      };
    }

    offset = dataOffset + chunkLength + (chunkLength % 2);
  }

  return { format: "WebP", mime: "image/webp", width: 0, height: 0 };
}

function readUInt24LE(buffer, offset) {
  return buffer[offset] + (buffer[offset + 1] << 8) + (buffer[offset + 2] << 16);
}

function buildReferenceImageSummary(input = {}, imageFacts = []) {
  const session = normalizeSession(input);
  const factsByPath = new Map(imageFacts.map((fact) => [toStringOrEmpty(fact.path), normalizeImageFact(fact)]));
  const images = session.referenceImages.map((filePath) => normalizeImageFact({
    path: filePath,
    ...factsByPath.get(filePath)
  }));

  if (images.length === 0) {
    return {
      hasImages: false,
      summary: "参照画像は未登録です。",
      features: [
        { label: "主要な被写体", detail: "画像を読み込むまで表示しません。" },
        { label: "概要", detail: "誤った特徴を出さないため、未読み込み時は空の状態を維持します。" }
      ]
    };
  }

  const readable = images.filter((image) => image.exists && image.readable);
  const missingCount = images.length - readable.length;
  const formats = uniqueNonEmpty(readable.map((image) => image.format));
  const dimensions = uniqueNonEmpty(readable.map(formatDimensions));
  const aspectText = uniqueNonEmpty(readable.map(describeAspect));
  const instruction = truncateText(session.instructions, 88);
  const hasColorPriority = session.priorities.includes("color-palette");

  return {
    hasImages: true,
    summary: [
      `${images.length}件の参照画像をキャラクター4面化の視覚的根拠として扱います。`,
      readable.length ? `${formatList(formats) || "画像"} ${formatList(dimensions) || "寸法未取得"}。` : "",
      missingCount ? `${missingCount}件は存在しないか読み込めません。` : ""
    ].filter(Boolean).join(" "),
    features: [
      {
        label: "主要な被写体",
        detail: "Tripo3D向け4面画像に変換する対象キャラクター。固有の顔、衣装、装備は画像プレビューと指示欄で確認します。"
      },
      {
        label: "雰囲気",
        detail: instruction
          ? `指示欄の内容を反映: ${instruction}`
          : "指示欄未入力。画像から読み取れる印象はユーザーが短く補足してください。"
      },
      {
        label: "色",
        detail: hasColorPriority
          ? "Color palette が重視要素です。主要色、差し色、明度差を画像プレビューで確認し、prompt pack に維持指定を入れます。"
          : "色維持を強める場合は Color palette を重視要素に追加してください。"
      },
      {
        label: "構図",
        detail: readable.length
          ? `${formatList(aspectText) || "縦横比未取得"}。${formatList(dimensions) || "寸法未取得"}。`
          : "読み込める画像がないため構図を表示できません。"
      },
      {
        label: "読み込み状態",
        detail: missingCount
          ? `${readable.length}/${images.length}件を読み込み可能。存在しない画像は代替表示にします。`
          : `${readable.length}/${images.length}件を読み込み可能。`
      }
    ]
  };
}

function normalizeImageFact(input = {}) {
  return {
    path: toStringOrEmpty(input.path),
    exists: Boolean(input.exists),
    readable: Boolean(input.readable),
    format: toStringOrEmpty(input.format),
    mime: toStringOrEmpty(input.mime),
    width: toPositiveInteger(input.width),
    height: toPositiveInteger(input.height),
    sizeBytes: toPositiveInteger(input.sizeBytes),
    error: toStringOrEmpty(input.error)
  };
}

function toPositiveInteger(value) {
  return Number.isInteger(value) && value > 0 ? value : 0;
}

function formatDimensions(image) {
  return image.width && image.height ? `${image.width}x${image.height}px` : "";
}

function describeAspect(image) {
  if (!image.width || !image.height) {
    return "";
  }
  const ratio = image.width / image.height;
  if (ratio > 1.15) {
    return "横長構図";
  }
  if (ratio < 0.87) {
    return "縦長構図";
  }
  return "正方形に近い構図";
}

function uniqueNonEmpty(values) {
  return Array.from(new Set(values.map(toStringOrEmpty).filter(Boolean)));
}

function formatList(values) {
  if (!values.length) {
    return "";
  }
  if (values.length <= 3) {
    return values.join(", ");
  }
  return `${values.slice(0, 3).join(", ")} ほか`;
}

function truncateText(value, maxLength) {
  const text = toStringOrEmpty(value).replace(/\s+/g, " ");
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength - 1)}...`;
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

function buildSingleViewPromptContext(session) {
  const imageNames = session.referenceImages.map((item) => path.basename(item)).join(", ") || "provided reference image(s)";
  const priorities = selectedChoices(session.priorities, DEFAULT_PRIORITIES);
  const exclusions = selectedChoices(session.exclusions, DEFAULT_EXCLUSIONS);
  const instruction = session.instructions.trim() || "No additional user instruction was provided; rely on the visible reference image features.";

  return [
    "Create one isolated orthographic character model-sheet view for Tripo3D 3D generation.",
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

function buildViewPrompt(viewKey, singleViewPrompt) {
  const spec = VIEW_SPECS[viewKey];
  if (!spec) {
    throw new Error(`Unknown view key: ${viewKey}`);
  }
  return [
    `Outcome: Generate the ${spec.label.toLowerCase()} view only for a Tripo3D character turnaround.`,
    singleViewPrompt,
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
  detectImageMetadata,
  buildReferenceImageSummary,
  buildPromptPack,
  buildViewPrompt,
  assessReview,
  inferGeneratedViewAssignments,
  formatPromptPackMarkdown
};
