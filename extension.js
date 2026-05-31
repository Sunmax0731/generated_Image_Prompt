"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vscode = require("vscode");
const {
  VIEW_KEYS,
  VIEW_SPECS,
  DEFAULT_PRIORITIES,
  DEFAULT_EXCLUSIONS,
  createDefaultSession,
  normalizeSession,
  detectImageMetadata,
  buildReferenceImageSummary,
  buildPromptPack,
  assessReview,
  inferGeneratedViewAssignments,
  formatPromptPackMarkdown
} = require("./src/workflow.cjs");

const EXTENSION_ID = "generated-image-prompt";
const VIEW_ID = "generatedImagePromptWorkflow";
const SESSION_DIR = ".tripo-image-prompt";
const SESSION_FILE = "session.json";
const PROMPT_PACK_FILE = "prompt-pack.md";
const MAX_INLINE_IMAGE_BYTES = 25 * 1024 * 1024;

function activate(context) {
  const store = new SessionStore(context);
  const provider = new WorkflowTreeProvider(store);

  context.subscriptions.push(vscode.window.registerTreeDataProvider(VIEW_ID, provider));
  context.subscriptions.push(vscode.workspace.onDidGrantWorkspaceTrust(() => provider.refresh()));

  registerCommand(context, "generated-image-prompt.openStudio", () => openStudio(context, store, provider, "studio"));
  registerCommand(context, "generated-image-prompt.importReferenceImages", () => importReferenceImages(store, provider));
  registerCommand(context, "generated-image-prompt.generatePromptPack", () => generatePromptPack(store, provider));
  registerCommand(context, "generated-image-prompt.copyPromptPack", () => copyPromptPack(store));
  registerCommand(context, "generated-image-prompt.importGeneratedViews", () => importGeneratedViews(store, provider));
  registerCommand(context, "generated-image-prompt.openReview", () => openStudio(context, store, provider, "review"));
  registerCommand(context, "generated-image-prompt.exportSession", () => exportSession(store, provider));
}

function deactivate() {}

function registerCommand(context, command, handler) {
  context.subscriptions.push(vscode.commands.registerCommand(command, async (...args) => {
    try {
      await handler(...args);
    } catch (error) {
      const message = error && error.message ? error.message : String(error);
      vscode.window.showErrorMessage(`Generated Image Prompt: ${message}`);
    }
  }));
}

class SessionStore {
  constructor(context) {
    this.context = context;
    this.cachedSession = null;
  }

  getWorkspaceRoot() {
    const folder = vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders[0];
    return folder ? folder.uri.fsPath : "";
  }

  getSessionPath() {
    const root = this.getWorkspaceRoot();
    return root ? path.join(root, SESSION_DIR, SESSION_FILE) : "";
  }

  getPromptPackPath() {
    const root = this.getWorkspaceRoot();
    return root ? path.join(root, SESSION_DIR, PROMPT_PACK_FILE) : "";
  }

  load() {
    const sessionPath = this.getSessionPath();
    if (!sessionPath || !fs.existsSync(sessionPath)) {
      this.cachedSession = this.cachedSession || createDefaultSession();
      return this.cachedSession;
    }

    const raw = fs.readFileSync(sessionPath, "utf8");
    this.cachedSession = normalizeSession(JSON.parse(raw));
    return this.cachedSession;
  }

  save(session) {
    if (!vscode.workspace.isTrusted) {
      throw new Error("Workspace Trust が必要です。Restricted Modeではセッションを書き込めません。");
    }
    const sessionPath = this.getSessionPath();
    if (!sessionPath) {
      throw new Error("ワークスペースを開いてから実行してください。");
    }
    const normalized = normalizeSession({
      ...session,
      updatedAt: new Date().toISOString()
    });
    fs.mkdirSync(path.dirname(sessionPath), { recursive: true });
    fs.writeFileSync(sessionPath, `${JSON.stringify(normalized, null, 2)}\n`, "utf8");
    this.cachedSession = normalized;
    return normalized;
  }

  update(mutator) {
    const session = normalizeSession(this.load());
    mutator(session);
    return this.save(session);
  }

  writePromptPack(pack) {
    if (!vscode.workspace.isTrusted) {
      throw new Error("Workspace Trust が必要です。Restricted Modeではprompt packを書き込めません。");
    }
    const promptPackPath = this.getPromptPackPath();
    if (!promptPackPath) {
      throw new Error("ワークスペースを開いてから実行してください。");
    }
    fs.mkdirSync(path.dirname(promptPackPath), { recursive: true });
    fs.writeFileSync(promptPackPath, `${formatPromptPackMarkdown(pack)}\n`, "utf8");
    return promptPackPath;
  }
}

class WorkflowTreeProvider {
  constructor(store) {
    this.store = store;
    this._onDidChangeTreeData = new vscode.EventEmitter();
    this.onDidChangeTreeData = this._onDidChangeTreeData.event;
  }

  refresh() {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element) {
    return element;
  }

  getChildren() {
    const session = this.store.load();
    const promptReady = Boolean(session.promptPack && session.promptPack.viewPrompts);
    const generatedCount = VIEW_KEYS.filter((key) => Boolean(session.generatedViews[key])).length;
    const trustLabel = vscode.workspace.isTrusted ? "trusted" : "restricted";

    return [
      workflowItem("参照画像", `${session.referenceImages.length}件`, "file-media", "generated-image-prompt.importReferenceImages"),
      workflowItem("4面プロンプト", promptReady ? "ready" : "missing", "sparkle", "generated-image-prompt.openStudio"),
      workflowItem("生成済み画像", `${generatedCount}/4`, "diff-added", "generated-image-prompt.importGeneratedViews"),
      workflowItem("レビュー", generatedCount === 4 ? "ready" : "pending", "checklist", "generated-image-prompt.openReview"),
      workflowItem("Workspace Trust", trustLabel, vscode.workspace.isTrusted ? "shield" : "warning", "generated-image-prompt.openStudio")
    ];
  }
}

function workflowItem(label, description, icon, command) {
  const item = new vscode.TreeItem(label, vscode.TreeItemCollapsibleState.None);
  item.description = description;
  item.iconPath = new vscode.ThemeIcon(icon);
  item.command = {
    command,
    title: label
  };
  return item;
}

async function ensureTrusted(actionName) {
  if (vscode.workspace.isTrusted) {
    return true;
  }
  const selected = await vscode.window.showWarningMessage(
    `${actionName} には Workspace Trust が必要です。Restricted Modeでは閲覧とコピーのみ利用できます。`,
    "Workspace Trustを開く"
  );
  if (selected === "Workspace Trustを開く") {
    await vscode.commands.executeCommand("workbench.trust.manage");
  }
  return false;
}

async function importReferenceImages(store, provider) {
  if (!(await ensureTrusted("参照画像の読み込み"))) {
    return;
  }
  const uris = await vscode.window.showOpenDialog({
    canSelectMany: true,
    canSelectFiles: true,
    canSelectFolders: false,
    filters: {
      Images: ["png", "jpg", "jpeg", "webp"]
    },
    title: "Tripo3D prompt generation reference images"
  });
  if (!uris || uris.length === 0) {
    return;
  }
  store.update((session) => {
    session.referenceImages = Array.from(new Set([...session.referenceImages, ...uris.map((uri) => uri.fsPath)]));
  });
  provider.refresh();
  vscode.window.showInformationMessage(`${uris.length}件の参照画像を登録しました。`);
}

async function generatePromptPack(store, provider, draft = null) {
  if (!(await ensureTrusted("4面プロンプト生成"))) {
    return null;
  }

  let session = store.load();
  if (!draft) {
    const instructions = await vscode.window.showInputBox({
      title: "キャラクター指示",
      prompt: "参照画像から特に反映したい要素、避けたい解釈、生成意図を入力してください。",
      value: session.instructions
    });
    if (instructions === undefined) {
      return null;
    }
    const priorities = await pickChoices("重視する要素", DEFAULT_PRIORITIES, session.priorities);
    if (!priorities) {
      return null;
    }
    const exclusions = await pickChoices("禁止事項", DEFAULT_EXCLUSIONS, session.exclusions);
    if (!exclusions) {
      return null;
    }
    draft = { instructions, priorities, exclusions };
  }

  const pack = buildPromptPack({ ...session, ...draft });
  session = store.save({ ...session, ...draft, promptPack: pack });
  store.writePromptPack(pack);
  provider.refresh();

  const selected = await vscode.window.showInformationMessage(
    "4面プロンプトを生成しました。",
    "コピー",
    "Studioを開く"
  );
  if (selected === "コピー") {
    await vscode.env.clipboard.writeText(formatPromptPackMarkdown(pack));
  }
  if (selected === "Studioを開く") {
    await vscode.commands.executeCommand("generated-image-prompt.openStudio");
  }
  return session;
}

async function pickChoices(title, catalog, selectedIds) {
  const selected = new Set(selectedIds);
  const items = catalog.map((item) => ({
    label: item.label,
    description: item.detail,
    id: item.id,
    picked: selected.has(item.id)
  }));
  const picked = await vscode.window.showQuickPick(items, {
    title,
    canPickMany: true,
    placeHolder: "Tripo3D向け資料画像として優先または除外する項目を選択"
  });
  return picked ? picked.map((item) => item.id) : null;
}

async function copyPromptPack(store) {
  const session = store.load();
  const pack = session.promptPack && session.promptPack.viewPrompts
    ? session.promptPack
    : buildPromptPack(session);
  await vscode.env.clipboard.writeText(formatPromptPackMarkdown(pack));
  vscode.window.showInformationMessage("4面プロンプトをクリップボードにコピーしました。");
}

async function importGeneratedViews(store, provider) {
  if (!(await ensureTrusted("生成済み画像の読み込み"))) {
    return;
  }
  const uris = await vscode.window.showOpenDialog({
    canSelectMany: true,
    canSelectFiles: true,
    canSelectFolders: false,
    filters: {
      Images: ["png", "jpg", "jpeg", "webp"]
    },
    title: "Image2.0で生成した前面・背面・左面・右面画像"
  });
  if (!uris || uris.length === 0) {
    return;
  }

  const assignments = inferGeneratedViewAssignments(uris.map((uri) => uri.fsPath));
  const session = store.update((draft) => {
    draft.generatedViews = { ...draft.generatedViews, ...assignments };
  });
  provider.refresh();

  const missing = VIEW_KEYS.filter((key) => !session.generatedViews[key]).map((key) => VIEW_SPECS[key].japaneseLabel);
  if (missing.length) {
    vscode.window.showWarningMessage(`生成済み画像を登録しました。未登録: ${missing.join(", ")}`);
  } else {
    vscode.window.showInformationMessage("前面・背面・左面・右面の生成済み画像を登録しました。");
  }
}

async function exportSession(store, provider) {
  if (!(await ensureTrusted("セッション書き出し"))) {
    return;
  }
  const session = store.load();
  const pack = session.promptPack && session.promptPack.viewPrompts
    ? session.promptPack
    : buildPromptPack(session);
  const promptPackPath = store.writePromptPack(pack);
  store.save({ ...session, promptPack: pack });
  provider.refresh();
  const selected = await vscode.window.showInformationMessage(
    `セッションを書き出しました: ${promptPackPath}`,
    "ファイルを開く"
  );
  if (selected === "ファイルを開く") {
    await vscode.window.showTextDocument(vscode.Uri.file(promptPackPath));
  }
}

async function openStudio(context, store, provider, mode) {
  const panel = vscode.window.createWebviewPanel(
    "generatedImagePromptStudio",
    mode === "review" ? "Generated Image Prompt Review" : "Generated Image Prompt Studio",
    vscode.ViewColumn.One,
    {
      enableScripts: true,
      retainContextWhenHidden: true,
      localResourceRoots: [
        vscode.Uri.file(store.getWorkspaceRoot() || context.extensionPath)
      ]
    }
  );

  const render = () => {
    const session = store.load();
    const pack = session.promptPack && session.promptPack.viewPrompts ? session.promptPack : buildPromptPack(session);
    panel.webview.html = renderStudioHtml(panel.webview, session, pack, mode, vscode.workspace.isTrusted);
  };

  panel.webview.onDidReceiveMessage(async (message) => {
    if (!message || typeof message.command !== "string") {
      return;
    }
    if (message.command === "importReferenceImages") {
      await vscode.commands.executeCommand("generated-image-prompt.importReferenceImages");
      render();
      return;
    }
    if (message.command === "importGeneratedViews") {
      await vscode.commands.executeCommand("generated-image-prompt.importGeneratedViews");
      render();
      return;
    }
    if (message.command === "copy") {
      const session = mergeDraft(store.load(), message.data);
      const pack = session.promptPack && session.promptPack.viewPrompts ? session.promptPack : buildPromptPack(session);
      await vscode.env.clipboard.writeText(formatPromptPackMarkdown(pack));
      vscode.window.showInformationMessage("4面プロンプトをコピーしました。");
      return;
    }
    if (message.command === "saveDraft" || message.command === "generate") {
      if (!(await ensureTrusted("Studioの保存"))) {
        return;
      }
      const next = mergeDraft(store.load(), message.data);
      if (message.command === "generate") {
        next.promptPack = buildPromptPack(next);
        store.writePromptPack(next.promptPack);
      }
      store.save(next);
      provider.refresh();
      render();
      return;
    }
  });

  render();
}

function mergeDraft(session, data = {}) {
  return normalizeSession({
    ...session,
    instructions: typeof data.instructions === "string" ? data.instructions : session.instructions,
    priorities: Array.isArray(data.priorities) ? data.priorities : session.priorities,
    exclusions: Array.isArray(data.exclusions) ? data.exclusions : session.exclusions
  });
}

function renderStudioHtml(webview, session, pack, mode, isTrusted) {
  const nonce = getNonce();
  const priorities = renderChoiceControls("priorities", DEFAULT_PRIORITIES, session.priorities);
  const exclusions = renderChoiceControls("exclusions", DEFAULT_EXCLUSIONS, session.exclusions);
  const referenceFacts = session.referenceImages.map(readImageFacts);
  const referenceSummary = renderReferenceSummary(buildReferenceImageSummary(session, referenceFacts));
  const references = renderImageList(session.referenceImages, referenceFacts);
  const generated = renderGeneratedViews(session.generatedViews);
  const prompts = VIEW_KEYS.map((key) => {
    const spec = VIEW_SPECS[key];
    return `<section class="prompt-block"><h3>${escapeHtml(spec.japaneseLabel)} / ${escapeHtml(spec.label)}</h3><textarea readonly>${escapeHtml(pack.viewPrompts[key])}</textarea></section>`;
  }).join("");
  const warnings = pack.warnings.length
    ? pack.warnings.map((item) => `<li>${escapeHtml(item)}</li>`).join("")
    : "<li>なし</li>";
  const checklist = assessReview({ ...session, promptPack: pack })
    .map((item) => `<li class="${escapeHtml(item.status)}"><span>${escapeHtml(item.status)}</span>${escapeHtml(item.detail)}</li>`)
    .join("");
  const trustBanner = isTrusted
    ? ""
    : `<div class="banner">Restricted Mode: 閲覧とコピーのみ利用できます。保存、画像登録、書き出しには Workspace Trust が必要です。</div>`;

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${webview.cspSource} file: data:; style-src 'unsafe-inline' ${webview.cspSource}; script-src 'nonce-${nonce}';">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated Image Prompt</title>
  <style>
    body { color: var(--vscode-foreground); background: var(--vscode-editor-background); font-family: var(--vscode-font-family); margin: 0; }
    main { padding: 16px; display: grid; gap: 16px; max-width: 1160px; }
    h1 { font-size: 20px; margin: 0; }
    h2 { font-size: 15px; margin: 0 0 8px; }
    h3 { font-size: 13px; margin: 0 0 6px; }
    .toolbar { display: flex; flex-wrap: wrap; gap: 8px; }
    button { color: var(--vscode-button-foreground); background: var(--vscode-button-background); border: 0; padding: 6px 10px; border-radius: 3px; cursor: pointer; }
    button.secondary { color: var(--vscode-button-secondaryForeground); background: var(--vscode-button-secondaryBackground); }
    button:disabled { opacity: .45; cursor: default; }
    textarea { width: 100%; box-sizing: border-box; min-height: 96px; color: var(--vscode-input-foreground); background: var(--vscode-input-background); border: 1px solid var(--vscode-input-border); padding: 8px; font-family: var(--vscode-editor-font-family); font-size: 12px; resize: vertical; }
    .prompt-block textarea { min-height: 180px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; }
    .panel { border: 1px solid var(--vscode-panel-border); padding: 12px; border-radius: 6px; background: var(--vscode-sideBar-background); }
    .choices { display: grid; gap: 6px; }
    label.choice { display: grid; grid-template-columns: 20px 1fr; gap: 6px; align-items: start; }
    .detail { display: block; opacity: .75; font-size: 11px; line-height: 1.35; }
    .thumbs { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; }
    .thumb { border: 1px solid var(--vscode-panel-border); padding: 6px; min-height: 56px; overflow-wrap: anywhere; }
    .thumb img { max-width: 100%; max-height: 150px; display: block; margin-bottom: 6px; object-fit: contain; background: var(--vscode-editor-background); }
    .thumb .meta { opacity: .72; font-size: 11px; margin-top: 4px; }
    .image-summary { border: 1px solid var(--vscode-panel-border); padding: 8px; margin-bottom: 8px; background: var(--vscode-editor-background); }
    .image-summary p { margin: 0 0 8px; line-height: 1.45; }
    .image-summary dl { display: grid; grid-template-columns: minmax(78px, auto) 1fr; gap: 5px 8px; margin: 0; }
    .image-summary dt { opacity: .78; font-weight: 600; }
    .image-summary dd { margin: 0; line-height: 1.4; }
    .banner { border-left: 3px solid var(--vscode-notificationsWarningIcon-foreground); padding: 8px; background: var(--vscode-inputValidation-warningBackground); }
    ul { margin: 0; padding-left: 18px; }
    li { margin: 4px 0; }
    li span { display: inline-block; min-width: 58px; opacity: .8; font-size: 11px; text-transform: uppercase; }
    .pass span { color: var(--vscode-testing-iconPassed); }
    .missing span { color: var(--vscode-testing-iconFailed); }
    .review span { color: var(--vscode-testing-iconQueued); }
  </style>
</head>
<body>
  <main data-mode="${escapeHtml(mode)}">
    <header>
      <h1>Generated Image Prompt</h1>
    </header>
    ${trustBanner}
    <div class="toolbar">
      <button id="importReferenceImages" ${isTrusted ? "" : "disabled"}>参照画像</button>
      <button id="saveDraft" ${isTrusted ? "" : "disabled"}>保存</button>
      <button id="generate" ${isTrusted ? "" : "disabled"}>4面プロンプト生成</button>
      <button id="copy">コピー</button>
      <button id="importGeneratedViews" class="secondary" ${isTrusted ? "" : "disabled"}>生成画像</button>
    </div>
    <section class="grid">
      <div class="panel">
        <h2>参照画像</h2>
        ${referenceSummary}
        ${references}
      </div>
      <div class="panel">
        <h2>生成済み4面画像</h2>
        ${generated}
      </div>
    </section>
    <section class="panel">
      <h2>キャラクター指示</h2>
      <textarea id="instructions">${escapeHtml(session.instructions)}</textarea>
    </section>
    <section class="grid">
      <div class="panel">
        <h2>重視要素</h2>
        <div class="choices">${priorities}</div>
      </div>
      <div class="panel">
        <h2>禁止事項</h2>
        <div class="choices">${exclusions}</div>
      </div>
    </section>
    <section class="panel">
      <h2>Warnings</h2>
      <ul>${warnings}</ul>
    </section>
    <section class="grid">
      ${prompts}
    </section>
    <section class="panel">
      <h2>Review</h2>
      <ul>${checklist}</ul>
    </section>
  </main>
  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();
    const collect = () => ({
      instructions: document.getElementById('instructions').value,
      priorities: Array.from(document.querySelectorAll('input[name="priorities"]:checked')).map((item) => item.value),
      exclusions: Array.from(document.querySelectorAll('input[name="exclusions"]:checked')).map((item) => item.value)
    });
    for (const id of ['importReferenceImages', 'importGeneratedViews']) {
      const element = document.getElementById(id);
      if (element) element.addEventListener('click', () => vscode.postMessage({ command: id }));
    }
    document.getElementById('saveDraft')?.addEventListener('click', () => vscode.postMessage({ command: 'saveDraft', data: collect() }));
    document.getElementById('generate')?.addEventListener('click', () => vscode.postMessage({ command: 'generate', data: collect() }));
    document.getElementById('copy')?.addEventListener('click', () => vscode.postMessage({ command: 'copy', data: collect() }));
  </script>
</body>
</html>`;
}

function renderChoiceControls(name, catalog, selectedIds) {
  const selected = new Set(selectedIds);
  return catalog.map((item) => {
    const checked = selected.has(item.id) ? "checked" : "";
    return `<label class="choice"><input type="checkbox" name="${escapeHtml(name)}" value="${escapeHtml(item.id)}" ${checked}><span>${escapeHtml(item.label)}<span class="detail">${escapeHtml(item.detail)}</span></span></label>`;
  }).join("");
}

function renderImageList(files, facts = []) {
  if (!files.length) {
    return `<div class="thumb">未登録</div>`;
  }
  const factsByPath = new Map(facts.map((fact) => [fact.path, fact]));
  return `<div class="thumbs">${files.map((filePath) => renderThumb(filePath, path.basename(filePath), factsByPath.get(filePath))).join("")}</div>`;
}

function renderGeneratedViews(generatedViews) {
  return `<div class="thumbs">${VIEW_KEYS.map((key) => {
    const filePath = generatedViews[key];
    const label = `${VIEW_SPECS[key].japaneseLabel} / ${VIEW_SPECS[key].label}`;
    return renderThumb(filePath, label);
  }).join("")}</div>`;
}

function renderReferenceSummary(summary) {
  const features = summary.features
    .map((item) => `<dt>${escapeHtml(item.label)}</dt><dd>${escapeHtml(item.detail)}</dd>`)
    .join("");
  return `<div class="image-summary"><p>${escapeHtml(summary.summary)}</p><dl>${features}</dl></div>`;
}

function renderThumb(filePath, label, fact = null) {
  if (!filePath) {
    return `<div class="thumb"><strong>${escapeHtml(label)}</strong><div>未登録</div></div>`;
  }
  const imageFact = fact || readImageFacts(filePath);
  const image = imageFact.previewSrc
    ? `<img src="${escapeAttribute(imageFact.previewSrc)}" alt="${escapeAttribute(label)}">`
    : "";
  return `<div class="thumb">${image}<strong>${escapeHtml(label)}</strong><div>${escapeHtml(formatImageStatus(imageFact, filePath))}</div>${renderImageMeta(imageFact)}</div>`;
}

function readImageFacts(filePath) {
  const base = {
    path: filePath,
    exists: false,
    readable: false,
    format: "",
    mime: "",
    width: 0,
    height: 0,
    sizeBytes: 0,
    error: "",
    previewSrc: ""
  };

  if (!filePath) {
    return base;
  }

  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) {
      return { ...base, exists: true, error: "not a file" };
    }
    const buffer = fs.readFileSync(filePath);
    const metadata = detectImageMetadata(buffer, filePath);
    const previewSrc = metadata.mime && stat.size <= MAX_INLINE_IMAGE_BYTES
      ? `data:${metadata.mime};base64,${buffer.toString("base64")}`
      : "";
    return {
      ...base,
      ...metadata,
      exists: true,
      readable: true,
      sizeBytes: stat.size,
      previewSrc,
      error: previewSrc ? "" : "preview unavailable"
    };
  } catch (error) {
    return {
      ...base,
      error: error && error.message ? error.message : String(error)
    };
  }
}

function formatImageStatus(imageFact, filePath) {
  const name = path.basename(filePath);
  if (!imageFact.exists) {
    return `${name} (missing)`;
  }
  if (!imageFact.readable) {
    return `${name} (unreadable)`;
  }
  return name;
}

function renderImageMeta(imageFact) {
  if (!imageFact.exists || !imageFact.readable) {
    return imageFact.error ? `<div class="meta">${escapeHtml(imageFact.error)}</div>` : "";
  }
  const parts = [
    imageFact.format,
    imageFact.width && imageFact.height ? `${imageFact.width}x${imageFact.height}px` : "",
    imageFact.sizeBytes ? formatBytes(imageFact.sizeBytes) : "",
    imageFact.previewSrc ? "" : "preview unavailable"
  ].filter(Boolean);
  return parts.length ? `<div class="meta">${escapeHtml(parts.join(" / "))}</div>` : "";
}

function formatBytes(value) {
  if (value >= 1024 * 1024) {
    return `${(value / (1024 * 1024)).toFixed(1)} MB`;
  }
  if (value >= 1024) {
    return `${Math.round(value / 1024)} KB`;
  }
  return `${value} B`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttribute(value) {
  return escapeHtml(value).replace(/`/g, "&#96;");
}

function getNonce() {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let text = "";
  for (let i = 0; i < 24; i += 1) {
    text += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return text;
}

module.exports = {
  activate,
  deactivate,
  SessionStore,
  WorkflowTreeProvider
};
