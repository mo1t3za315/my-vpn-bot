/* AI Builder — انتخاب چند مدل، API Key، چت هم‌زمان برای ساخت سایت/اپلیکیشن */
"use strict";

/* ---------- پیکربندی ارائه‌دهنده‌ها ---------- */

const PROVIDERS = {
  openai: {
    name: "OpenAI (GPT)",
    type: "openai",
    modelsUrl: "https://api.openai.com/v1/models",
    keyUrl: "https://platform.openai.com/api-keys",
    models: ["gpt-4o", "gpt-4o-mini", "gpt-4.1", "gpt-4.1-mini", "o3", "o4-mini"],
  },
  anthropic: {
    name: "Anthropic (Claude)",
    type: "anthropic",
    modelsUrl: "https://api.anthropic.com/v1/models",
    keyUrl: "https://console.anthropic.com/settings/keys",
    models: [
      "claude-sonnet-4-20250514",
      "claude-opus-4-20250514",
      "claude-3-7-sonnet-20250219",
      "claude-3-5-haiku-20241022",
    ],
  },
  google: {
    name: "Google Gemini",
    type: "gemini",
    modelsUrl: "https://generativelanguage.googleapis.com/v1beta/models",
    keyUrl: "https://aistudio.google.com/apikey",
    models: ["gemini-2.5-pro", "gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-pro"],
  },
  openrouter: {
    name: "OpenRouter (همه مدل‌ها در یک API)",
    type: "openai",
    modelsUrl: "https://openrouter.ai/api/v1/models",
    keyUrl: "https://openrouter.ai/keys",
    models: [
      "openai/gpt-4o",
      "anthropic/claude-sonnet-4",
      "google/gemini-2.5-pro",
      "meta-llama/llama-4-maverick",
      "deepseek/deepseek-chat-v3-0324",
    ],
  },
  mistral: {
    name: "Mistral AI",
    type: "openai",
    modelsUrl: "https://api.mistral.ai/v1/models",
    keyUrl: "https://console.mistral.ai/api-keys",
    models: ["mistral-large-latest", "mistral-medium-latest", "codestral-latest", "mistral-small-latest"],
  },
  groq: {
    name: "Groq (سریع)",
    type: "openai",
    modelsUrl: "https://api.groq.com/openai/v1/models",
    keyUrl: "https://console.groq.com/keys",
    models: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "qwen-2.5-32b", "deepseek-r1-distill-llama-70b"],
  },
  deepseek: {
    name: "DeepSeek",
    type: "openai",
    modelsUrl: "https://api.deepseek.com/v1/models",
    keyUrl: "https://platform.deepseek.com/api_keys",
    models: ["deepseek-chat", "deepseek-reasoner"],
  },
  xai: {
    name: "xAI (Grok)",
    type: "openai",
    modelsUrl: "https://api.x.ai/v1/models",
    keyUrl: "https://console.x.ai",
    models: ["grok-4", "grok-3", "grok-3-mini", "grok-2-1212"],
  },
  together: {
    name: "Together AI",
    type: "openai",
    modelsUrl: "https://api.together.xyz/v1/models",
    keyUrl: "https://api.together.ai/settings/api-keys",
    models: ["meta-llama/Llama-4-Maverick-17B-128E-Instruct-FP8", "Qwen/Qwen2.5-Coder-32B-Instruct"],
  },
  cohere: {
    name: "Cohere",
    type: "openai",
    modelsUrl: "https://api.cohere.com/v1/models",
    keyUrl: "https://dashboard.cohere.com/api-keys",
    models: ["command-a-03-2025", "command-r-plus-08-2024"],
  },
  custom: {
    name: "سرویس دیگر (سازگار با OpenAI)",
    type: "openai",
    custom: true,
    keyUrl: "",
    models: [],
  },
};

const SYSTEM_PROMPT = [
  "تو یک مهندس نرم‌افزار ارشد و متخصص فول‌استک هستی.",
  "کاربر با زبان فارسی (یا هر زبانی) درخواست می‌دهد و تو باید کد کامل، اجرایی و باکیفیت تولید کنی.",
  "قوانین مهم:",
  "1) برای وب‌سایت‌ها همیشه یک فایل HTML کامل و مستقل بساز که CSS و JavaScript داخل همان فایل باشد تا مستقیماً قابل اجرا و پیش‌نمایش باشد.",
  "2) بلوک‌های کد را همیشه با مشخص کردن زبان بنویس، مثلاً ```html یا ```python.",
  "3) بعد از کد، توضیح کوتاهی از نحوه اجرا و امکانات بده و پیشنهاد بهبودهای بعدی را مطرح کن.",
  "4) اگر درخواست مبهم بود، یک نسخه کامل و منطقی بساز و در پایان سؤالات شفاف‌سازی بپرس.",
  "5) طراحی‌ها مدرن، ریسپانسیو و راست‌به‌چپ (RTL) برای محتوای فارسی باشند.",
  "6) کد امن بنویس؛ کلیدهای API یا اطلاعات حساس را هرگز در کد سخت‌کد (hardcode) نکن.",
  "7) در پروژه‌های چندفایلی، بلوک کد هر فایل را با title نام فایل مشخص کن؛ مثلاً ```html title=index.html یا ```css title=style.css یا ```javascript title=app.js.",
].join("\n");

const SETTINGS_KEY = "ai-builder-settings-v2";
const SESSIONS_KEY = "ai-builder-sessions-v1";

/* ---------- وضعیت برنامه ---------- */

const state = {
  selected: [],        // [{ pid, model }]
  keys: {},            // { pid: apiKey }
  customBase: "",
  models: [],          // مدل‌های ارائه‌دهنده‌ی در حال نمایش
  history: [],         // [{ role, content, model?, attachments? }]
  sessionId: null,
  pendingFiles: [],    // [{ kind, name, mime, dataUrl?, text? }]
  project: [],         // [{ name, content }] — پروژه چندفایلی Workspace
  controllers: [],
  activeStreams: 0,
};

/* ---------- ابزارها ---------- */

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add("hidden"), 2600);
}

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function providerBase(pid) {
  if (pid === "custom") return (state.customBase || "").replace(/\/+$/, "");
  return "";
}

function tagOf(sel) {
  return `${sel.pid}::${sel.model}`;
}

function friendlyTag(tag) {
  const [pid, model] = String(tag).split("::");
  return `${(PROVIDERS[pid] || {}).name || pid} • ${model || ""}`;
}

function saveSettings() {
  const remember = $("rememberKey") ? $("rememberKey").checked : true;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({
    selected: state.selected,
    customBase: state.customBase,
    keys: remember ? state.keys : {},
  }));
}

function loadSettings() {
  try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch { return {}; }
}

/* ---------- ذخیره‌ی گفتگوها (تاریخچه) ---------- */

function loadSessions() {
  try {
    const data = JSON.parse(localStorage.getItem(SESSIONS_KEY));
    return data && Array.isArray(data.sessions) ? data : { sessions: [], currentId: null };
  } catch { return { sessions: [], currentId: null }; }
}

function saveSessions(sessions, currentId) {
  localStorage.setItem(SESSIONS_KEY, JSON.stringify({ sessions, currentId }));
}

function currentSession(sessions) {
  if (!state.sessionId) return null;
  return sessions.find((s) => s.id === state.sessionId) || null;
}

function persistSession() {
  if (!state.sessionId && !state.history.length) return;
  const sessions = loadSessions().sessions;
  let session = currentSession(sessions);
  if (!session) {
    state.sessionId = `s-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    session = { id: state.sessionId, title: "", createdAt: Date.now(), messages: [] };
    sessions.push(session);
  }
  const firstUser = state.history.find((m) => m.role === "user");
  session.title = firstUser ? firstUser.content.slice(0, 60) : "گفتگوی بدون عنوان";
  session.updatedAt = Date.now();
  session.messages = state.history;
  sessions.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const payload = JSON.stringify({ sessions, currentId: state.sessionId });
  try {
    localStorage.setItem(SESSIONS_KEY, payload);
  } catch {
    for (const s of sessions) {
      for (const m of s.messages || []) {
        for (const a of m.attachments || []) { delete a.dataUrl; delete a.text; a.stripped = true; }
      }
    }
    try {
      localStorage.setItem(SESSIONS_KEY, JSON.stringify({ sessions, currentId: state.sessionId }));
      showToast("به دلیل کمبود فضای ذخیره‌سازی مرورگر، محتوای پیوست‌ها در تاریخچه ذخیره نشد.");
    } catch { /* تاریخچه خیلی بزرگ است */ }
  }
}

function startNewChat() {
  state.sessionId = null;
  state.history = [];
  $("messages").innerHTML = "";
  addGreeting();
  updateUsageChip();
  closeHistory();
  showStep("stepChat");
}

function clearCurrentChat() {
  state.history = [];
  persistSession();
  renderAllMessages();
  addGreeting();
  updateUsageChip();
  showToast("گفتگوی فعلی پاک شد.");
}

function addGreeting() {
  addMessage("assistant", "سلام! 👋 من آماده‌ام.\nچه چیزی برایت بسازم؟ مثلاً بنویس: «یک وب‌سایت رزومه شخصی مدرن بساز» یا «یک اپلیکیشن توتو با جاوااسکریپت بساز».");
}

function exportConversation() {
  if (!state.history.length) { showToast("گفتگویی برای خروجی وجود ندارد."); return; }
  const lines = [`# گفتگوی AI Builder — ${new Date().toLocaleString("fa-IR")}`, ""];
  for (const m of state.history) {
    if (m.role === "user") lines.push(`## 👤 کاربر`, "", m.content, "");
    else lines.push(`## 🤖 ${m.model ? friendlyTag(m.model) : "دستیار"}`, "", m.content, "");
  }
  const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "ai-builder-chat.md";
  a.click();
  URL.revokeObjectURL(a.href);
  showToast("خروجی Markdown دانلود شد ✓");
}

function renderHistoryList() {
  const { sessions, currentId } = loadSessions();
  const list = $("historyList");
  list.innerHTML = "";
  if (!sessions.length) {
    list.innerHTML = `<div class="model-empty">هنوز گفتگویی ذخیره نشده است.</div>`;
    return;
  }
  for (const s of sessions) {
    const item = document.createElement("div");
    item.className = "history-item" + (s.id === currentId ? " selected" : "");
    const date = new Date(s.updatedAt || s.createdAt || Date.now()).toLocaleString("fa-IR");
    item.innerHTML = `
      <div class="history-info">
        <span class="history-title">${escapeHtml(s.title || "بدون عنوان")}</span>
        <span class="history-date">${escapeHtml(date)} • ${s.messages.length} پیام</span>
      </div>
      <div class="history-actions">
        <button type="button" data-action="open" data-id="${s.id}">باز کردن</button>
        <button type="button" data-action="delete" data-id="${s.id}" class="del">حذف</button>
      </div>`;
    list.appendChild(item);
  }
}

function openSession(id) {
  const sessions = loadSessions().sessions;
  const s = sessions.find((x) => x.id === id);
  if (!s) return;
  state.sessionId = id;
  state.history = s.messages.slice();
  $("messages").innerHTML = "";
  state.history.forEach((m) => addMessage(m.role, m.content, m.model, m.attachments));
  saveSessions(sessions, id);
  closeHistory();
  showStep("stepChat");
  $("promptInput").focus();
}

function deleteSession(id) {
  let { sessions, currentId } = loadSessions();
  sessions = sessions.filter((s) => s.id !== id);
  if (currentId === id) {
    currentId = null;
    state.sessionId = null;
    state.history = [];
    $("messages").innerHTML = "";
    addGreeting();
  }
  saveSessions(sessions, currentId);
  renderHistoryList();
  showToast("گفتگو حذف شد.");
}

function openHistory() {
  renderHistoryList();
  $("historyModal").classList.remove("hidden");
}

function closeHistory() {
  $("historyModal").classList.add("hidden");
}

/* ---------- رندر پیام‌ها (Markdown سبک) ---------- */

function renderMarkdown(text) {
  const parts = String(text).split(/```/);
  let html = "";
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) {
      const nl = parts[i].indexOf("\n");
      const info = (nl > -1 ? parts[i].slice(0, nl) : "").trim();
      const lang = info.split(/\s/)[0].toLowerCase();
      const fileMatch = info.match(/(?:^|\s)(?:title|file)=(\S+)/i);
      const code = nl > -1 ? parts[i].slice(nl + 1) : parts[i];
      html += buildCodeBlock(code.replace(/\n$/, ""), lang, fileMatch ? fileMatch[1] : "");
    } else {
      html += renderInline(parts[i]);
    }
  }
  return html;
}

function renderInline(md) {
  const lines = escapeHtml(md).split("\n");
  let html = "", inList = false, inCode = false;

  const flushList = () => { if (inList) { html += "</ul>"; inList = false; } };
  const inline = (s) => s
    .replace(/`([^`]+)`/g, '<code class="inline">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

  for (const line of lines) {
    if (/^\s*```/.test(line)) { flushList(); inCode = !inCode; continue; }
    if (inCode) { html += line + "\n"; continue; }
    if (/^\s*(###|##|#)\s/.test(line)) {
      flushList();
      const level = line.match(/^#+/)[0].length;
      html += `<h${Math.min(level + 2, 6)}>${inline(line.replace(/^#+\s*/, ""))}</h${Math.min(level + 2, 6)}>`;
    } else if (/^\s*[-*•]\s+/.test(line)) {
      if (!inList) { html += "<ul>"; inList = true; }
      html += `<li>${inline(line.replace(/^\s*[-*•]\s+/, ""))}</li>`;
    } else if (line.trim() === "") {
      flushList();
    } else {
      flushList();
      html += `<p>${inline(line)}</p>`;
    }
  }
  flushList();
  return html;
}

let codeCounter = 0;

function buildCodeBlock(code, lang, fileName) {
  const id = `code-${++codeCounter}`;
  const isHtml = lang === "html" || (!lang && /<html|<!doctype/i.test(code));
  const safe = escapeHtml(code);
  const label = fileName || lang || "code";
  const previewBtn = isHtml ? `<button type="button" data-action="preview" data-target="${id}">👁 پیش‌نمایش</button>` : "";
  return `
    <div class="code-block">
      <div class="code-head">
        <span>${escapeHtml(label)}</span>
        <span class="actions">
          ${previewBtn}
          <button type="button" data-action="addfile" data-target="${id}"${fileName ? ` data-file="${escapeHtml(fileName)}"` : ""} title="افزودن/به‌روزرسانی در Workspace">➕ پروژه</button>
          <button type="button" data-action="download" data-target="${id}">⬇ دانلود</button>
          <button type="button" data-action="copy" data-target="${id}">📋 کپی</button>
        </span>
      </div>
      <pre><code id="${id}" data-lang="${escapeHtml(lang || "txt")}" data-raw="${escapeHtml(code)}">${safe}</code></pre>
    </div>`;
}

function wireCodeActions(container) {
  if (container._wired) return;
  container._wired = true;
  container.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const el = document.getElementById(btn.dataset.target);
    if (!el) return;
    const raw = el.dataset.raw;
    const lang = el.dataset.lang || "txt";
    if (btn.dataset.action === "copy") {
      navigator.clipboard.writeText(raw).then(() => showToast("کد کپی شد ✓"));
    } else if (btn.dataset.action === "download") {
      const ext = { html: "html", javascript: "js", js: "js", python: "py", css: "css", json: "json" }[lang] || "txt";
      const blob = new Blob([raw], { type: "text/plain;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `ai-builder-file.${ext}`;
      a.click();
      URL.revokeObjectURL(a.href);
    } else if (btn.dataset.action === "preview") {
      openPreview(raw);
    } else if (btn.dataset.action === "addfile") {
      const def = btn.dataset.file || defaultNameForLang(lang);
      const name = prompt("نام فایل در Workspace:", def);
      if (name && name.trim()) {
        addToProject(name.trim(), raw);
        showToast(`«${name.trim()}» در Workspace ذخیره شد ✓`);
      }
    }
  });
}

function defaultNameForLang(lang) {
  return { html: "index.html", css: "style.css", javascript: "app.js", js: "app.js", python: "main.py", json: "data.json" }[lang] || `file.${lang}`;
}

/* ---------- پیش‌نمایش ---------- */

function openPreview(html) {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  $("previewFrame").src = url;
  $("openTabLink").href = url;
  $("previewModal").classList.remove("hidden");
  $("previewModal")._blobUrl = url;
}

function closePreview() {
  const url = $("previewModal")._blobUrl;
  if (url) URL.revokeObjectURL(url);
  $("previewFrame").src = "about:blank";
  $("previewModal").classList.add("hidden");
}

/* ---------- پروژه چندفایلی (Workspace) ---------- */

const PROJECT_KEY = "ai-builder-project-v1";
let wsActive = null;
let wsBlobUrl = null;
let wsSaveTimer = null;

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function addToProject(name, content) {
  const f = state.project.find((x) => x.name === name);
  if (f) f.content = content;
  else state.project.push({ name, content });
  saveProject();
}

function saveProject() {
  try { localStorage.setItem(PROJECT_KEY, JSON.stringify(state.project)); } catch { /* سهمیه پر */ }
}

function loadProject() {
  try { return JSON.parse(localStorage.getItem(PROJECT_KEY)) || []; } catch { return []; }
}

function bundleProject() {
  const htmlFile = state.project.find((f) => /\.html?$/i.test(f.name));
  if (!htmlFile) return null;
  let html = htmlFile.content;
  for (const f of state.project) {
    if (f === htmlFile) continue;
    if (/\.css$/i.test(f.name)) {
      html = html.replace(
        new RegExp(`<link[^>]*href=["']\\.?/?${escapeRegExp(f.name)}["'][^>]*>`, "gi"),
        () => `<style>\n${f.content}\n</style>`
      );
    } else if (/\.js$/i.test(f.name)) {
      html = html.replace(
        new RegExp(`<script[^>]*src=["']\\.?/?${escapeRegExp(f.name)}["'][^>]*>\\s*</script>`, "gi"),
        () => `<script>\n${f.content}\n</script>`
      );
    }
  }
  return html;
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(u8) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function makeZip(entries) {
  const enc = new TextEncoder();
  const chunks = [];
  const central = [];
  let offset = 0;
  for (const e of entries) {
    const nameBytes = enc.encode(e.name);
    const data = e.data;
    const crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true);
    h.setUint16(4, 20, true);
    h.setUint16(6, 0x0800, true);
    h.setUint16(8, 0, true);
    h.setUint16(10, 0, true);
    h.setUint16(12, 0x21, true);
    h.setUint32(14, crc, true);
    h.setUint32(18, data.length, true);
    h.setUint32(22, data.length, true);
    h.setUint16(26, nameBytes.length, true);
    h.setUint16(28, 0, true);
    chunks.push(new Uint8Array(h.buffer), nameBytes, data);
    central.push({ nameBytes, crc, size: data.length, offset });
    offset += 30 + nameBytes.length + data.length;
  }
  const centralStart = offset;
  let centralSize = 0;
  for (const c of central) {
    const h = new DataView(new ArrayBuffer(46));
    h.setUint32(0, 0x02014b50, true);
    h.setUint16(4, 20, true);
    h.setUint16(6, 20, true);
    h.setUint16(8, 0x0800, true);
    h.setUint16(12, 0, true);
    h.setUint16(14, 0x21, true);
    h.setUint32(16, c.crc, true);
    h.setUint32(20, c.size, true);
    h.setUint32(24, c.size, true);
    h.setUint16(28, c.nameBytes.length, true);
    h.setUint32(42, c.offset, true);
    chunks.push(new Uint8Array(h.buffer), c.nameBytes);
    centralSize += 46 + c.nameBytes.length;
  }
  const eocd = new DataView(new ArrayBuffer(22));
  eocd.setUint32(0, 0x06054b50, true);
  eocd.setUint16(8, central.length, true);
  eocd.setUint16(10, central.length, true);
  eocd.setUint32(12, centralSize, true);
  eocd.setUint32(16, centralStart, true);
  chunks.push(new Uint8Array(eocd.buffer));
  return new Blob(chunks, { type: "application/zip" });
}

function downloadProjectZip() {
  if (!state.project.length) { showToast("پروژه خالی است."); return; }
  const enc = new TextEncoder();
  const entries = state.project.map((f) => ({ name: f.name, data: enc.encode(f.content) }));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(makeZip(entries));
  a.download = "ai-builder-project.zip";
  a.click();
  URL.revokeObjectURL(a.href);
  showToast("ZIP پروژه دانلود شد ✓");
}

function openWorkspace() {
  $("workspaceModal").classList.remove("hidden");
  if (!state.project.length) {
    state.project.push({
      name: "index.html",
      content: "<!DOCTYPE html>\n<html lang=\"fa\" dir=\"rtl\">\n<head>\n<meta charset=\"UTF-8\">\n<title>پروژه جدید</title>\n</head>\n<body>\n  <h1>سلام!</h1>\n</body>\n</html>",
    });
    saveProject();
  }
  if (!wsActive || !state.project.find((f) => f.name === wsActive)) {
    wsActive = (state.project.find((f) => /\.html?$/i.test(f.name)) || state.project[0]).name;
  }
  renderWsFileList();
  loadWsFile();
}

function closeWorkspace() {
  if (wsBlobUrl) { URL.revokeObjectURL(wsBlobUrl); wsBlobUrl = null; }
  $("wsPreview").src = "about:blank";
  $("workspaceModal").classList.add("hidden");
}

function renderWsFileList() {
  const list = $("wsFileList");
  list.innerHTML = "";
  for (const f of state.project) {
    const item = document.createElement("div");
    item.className = "ws-file-item" + (f.name === wsActive ? " active" : "");
    const name = document.createElement("span");
    name.textContent = f.name;
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "✕";
    del.title = "حذف فایل";
    del.addEventListener("click", (e) => {
      e.stopPropagation();
      state.project = state.project.filter((x) => x !== f);
      if (wsActive === f.name) wsActive = state.project[0]?.name || null;
      saveProject();
      renderWsFileList();
      if (wsActive) loadWsFile();
      else { $("wsEditor").value = ""; $("wsFileName").value = ""; }
      refreshWsPreview();
    });
    item.appendChild(name);
    item.appendChild(del);
    item.addEventListener("click", () => { wsActive = f.name; renderWsFileList(); loadWsFile(); });
    list.appendChild(item);
  }
}

function loadWsFile() {
  const f = state.project.find((x) => x.name === wsActive);
  if (!f) return;
  $("wsEditor").value = f.content;
  $("wsFileName").value = f.name;
  refreshWsPreview();
}

function refreshWsPreview() {
  const frame = $("wsPreview");
  if (wsBlobUrl) URL.revokeObjectURL(wsBlobUrl);
  const html = bundleProject();
  const blob = new Blob(
    [html || "<p style='font-family:sans-serif;padding:20px;color:#333'>فایل HTML در پروژه نیست — پیش‌نمایش از index.html ساخته می‌شود.</p>"],
    { type: "text/html;charset=utf-8" }
  );
  wsBlobUrl = URL.createObjectURL(blob);
  frame.src = wsBlobUrl;
}

function sendProjectToModel() {
  if (!state.project.length) { showToast("پروژه خالی است."); return; }
  state.pendingFiles = state.project
    .slice(0, MAX_ATTACHMENTS)
    .map((f) => ({ kind: "text", name: f.name, mime: "text/plain", text: f.content }));
  renderAttachBar();
  closeWorkspace();
  showStep("stepChat");
  $("promptInput").focus();
  showToast("فایل‌های پروژه پیوست شد — بگو چه تغییری می‌خواهی.");
}

/* ---------- تم ---------- */

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("themeToggle").textContent = theme === "light" ? "🌙 حالت تیره" : "☀️ حالت روشن";
  localStorage.setItem("ai-builder-theme", theme);
}

/* ---------- مرحله ۱: مدل‌ها ---------- */

function fillProviderSelect() {
  const sel = $("providerSelect");
  sel.innerHTML = "";
  for (const [id, p] of Object.entries(PROVIDERS)) {
    const opt = document.createElement("option");
    opt.value = id;
    opt.textContent = p.name;
    sel.appendChild(opt);
  }
}

async function loadModels() {
  const pid = $("providerSelect").value;
  const p = PROVIDERS[pid];
  const list = $("modelList");
  list.innerHTML = `<div class="model-loading">در حال دریافت لیست مدل‌ها…</div>`;

  let models = [];
  const key = state.keys[pid] || "";
  try {
    if (p.type === "openai") {
      const url = p.custom ? providerBase(pid) + "/models" : p.modelsUrl;
      if (!url) throw new Error("ابتدا Base URL را وارد کنید");
      const res = await fetch(url, { headers: key ? { Authorization: `Bearer ${key}` } : {} });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      models = (data.data || data.models || []).map((m) => m.id || m.name).filter(Boolean);
    } else if (p.type === "anthropic") {
      const res = await fetch(p.modelsUrl, {
        headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      models = (data.data || []).map((m) => m.id).filter(Boolean);
    } else if (p.type === "gemini") {
      const res = await fetch(`${p.modelsUrl}?key=${encodeURIComponent(key)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      models = (data.models || [])
        .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
        .map((m) => (m.name || "").replace(/^models\//, ""))
        .filter(Boolean);
    }
  } catch (err) {
    models = [];
    list.innerHTML = `
      <div class="model-empty">
        دریافت آنلاین مدل‌ها ناموفق بود (${escapeHtml(err.message)}).<br>
        لیست پیش‌فرض نمایش داده شده است — اگر کلید را در مرحله بعد وارد کنید، دوباره می‌توانید لیست کامل را بگیرید.
      </div>`;
  }

  if (!models.length) models = p.models.slice();

  state.models = models;
  renderModelList();
}

function updateSelectedCount() {
  const el = $("selectedCount");
  const n = state.selected.length;
  el.classList.toggle("hidden", n === 0);
  el.textContent = n
    ? `✓ ${n} مدل انتخاب شد${n > 1 ? " — در چت هم‌زمان پاسخ می‌دهند" : ""}`
    : "";
  $("toKeyBtn").disabled = n === 0;
}

function renderModelList() {
  const list = $("modelList");
  const pid = $("providerSelect").value;
  const q = $("modelSearch").value.trim().toLowerCase();
  const filtered = q ? state.models.filter((m) => m.toLowerCase().includes(q)) : state.models;
  list.innerHTML = "";
  if (!filtered.length) {
    list.innerHTML = `<div class="model-empty">مدلی پیدا نشد.</div>`;
    return;
  }
  for (const m of filtered) {
    const isSelected = state.selected.some((s) => s.pid === pid && s.model === m);
    const item = document.createElement("div");
    item.className = "model-item" + (isSelected ? " selected" : "");
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", String(isSelected));
    item.innerHTML = `<span class="m-id">${escapeHtml(m)}</span><span class="m-badge">${isSelected ? "✓ انتخاب شده" : "انتخاب"}</span>`;
    item.addEventListener("click", () => {
      if (isSelected) state.selected = state.selected.filter((s) => !(s.pid === pid && s.model === m));
      else state.selected.push({ pid, model: m });
      saveSettings();
      renderModelList();
      updateSelectedCount();
    });
    list.appendChild(item);
  }
}

/* ---------- مرحله ۲: کلیدها ---------- */

function showStep(id) {
  for (const s of ["stepModel", "stepKey", "stepChat"]) $(s).classList.add("hidden");
  $(id).classList.remove("hidden");
  window.scrollTo({ top: 0 });
}

function renderKeyInputs() {
  const pids = [...new Set(state.selected.map((s) => s.pid))];
  const wrap = $("keyInputs");
  wrap.innerHTML = "";
  for (const pid of pids) {
    const p = PROVIDERS[pid];
    const row = document.createElement("div");
    row.className = "key-block";
    row.innerHTML = `
      <label class="field-label">
        ${escapeHtml(p.name)}
        ${p.keyUrl ? ` — <a href="${p.keyUrl}" target="_blank" rel="noopener">دریافت کلید</a>` : ""}
      </label>
      ${p.custom ? `<input class="input base-input" type="url" placeholder="https://example.com/v1" dir="ltr" data-pid="${pid}" value="${escapeHtml(state.customBase || "")}">` : ""}
      <div class="key-row">
        <input class="input key-input" type="password" placeholder="API Key…" dir="ltr" autocomplete="off" data-pid="${pid}" value="${escapeHtml(state.keys[pid] || "")}">
        <button class="ghost-btn toggle-btn" type="button">نمایش</button>
      </div>`;
    wrap.appendChild(row);
  }

  wrap.querySelectorAll(".toggle-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const inp = btn.parentElement.querySelector(".key-input");
      inp.type = inp.type === "password" ? "text" : "password";
      btn.textContent = inp.type === "password" ? "نمایش" : "پنهان";
    });
  });
  wrap.querySelectorAll(".base-input").forEach((inp) => {
    inp.addEventListener("input", () => {
      state.customBase = inp.value.trim();
      saveSettings();
    });
  });
}

function keyError(msg) {
  const el = $("keyError");
  el.textContent = msg;
  el.classList.toggle("hidden", !msg);
}

function startChat() {
  keyError("");
  const pids = [...new Set(state.selected.map((s) => s.pid))];
  for (const pid of pids) {
    const inp = document.querySelector(`.key-input[data-pid="${pid}"]`);
    if (inp) state.keys[pid] = inp.value.trim();
  }
  saveSettings();

  for (const pid of pids) {
    if (!state.keys[pid]) { keyError(`لطفاً API Key مربوط به ${PROVIDERS[pid].name} را وارد کنید.`); return; }
    if (PROVIDERS[pid].custom && !state.customBase) { keyError("برای سرویس سفارشی، Base URL الزامی است."); return; }
  }
  if (!state.selected.length) { keyError("ابتدا حداقل یک مدل انتخاب کنید."); showStep("stepModel"); return; }

  const names = [...new Set(state.selected.map((s) => PROVIDERS[s.pid].name))].join(" + ");
  const modelsLabel = state.selected.length <= 2
    ? state.selected.map((s) => s.model).join(" + ")
    : `${state.selected[0].model} + ${state.selected.length - 1} مدل دیگر`;

  $("statusChip").classList.remove("hidden");
  $("statusText").textContent = `${names} • ${modelsLabel}`;
  $("chatModelName").textContent = `${names} • ${modelsLabel}`;

  showStep("stepChat");
  $("messages").innerHTML = "";
  if (!state.history.length) {
    addGreeting();
  } else {
    renderAllMessages();
  }
  updateUsageChip();
  $("promptInput").focus();
}

/* ---------- مرحله ۳: چت ---------- */

function addMessage(role, content, modelTag, attachments, idx) {
  const wrap = document.createElement("div");
  wrap.className = `msg ${role}`;
  if (role === "assistant") {
    let inner = "";
    if (modelTag) {
      inner += `<div class="msg-tag">🤖 ${escapeHtml(friendlyTag(modelTag))}<button type="button" data-regen="${escapeHtml(modelTag)}" title="پاسخ دوباره از این مدل">🔄 دوباره</button></div>`;
    }
    inner += renderMarkdown(content);
    wrap.innerHTML = inner;
    wireCodeActions(wrap);
  } else {
    let inner = escapeHtml(content);
    for (const f of attachments || []) {
      if (f.kind === "image" && f.dataUrl) {
        inner += `<br><img class="attach-img" src="${f.dataUrl}" alt="${escapeHtml(f.name)}">`;
      } else {
        inner += `<br><span class="attach-chip">📄 ${escapeHtml(f.name)}${f.stripped ? " — محتوا ذخیره نشده" : ""}</span>`;
      }
    }
    if (Number.isInteger(idx)) {
      inner += `<div class="msg-actions"><button type="button" data-edit="${idx}" title="ویرایش و ارسال دوباره">✏️ ویرایش</button></div>`;
    }
    wrap.innerHTML = inner;
  }
  $("messages").appendChild(wrap);
  $("messages").scrollTop = $("messages").scrollHeight;
  return wrap;
}

/* ---------- پیوست‌ها (فایل و عکس) ---------- */

const IMAGE_MIMES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const TEXT_EXT_RE = /\.(txt|md|markdown|json|csv|tsv|xml|ya?ml|ini|cfg|conf|env|log|html?|css|js|jsx|ts|tsx|py|java|kt|c|h|cpp|cs|go|rs|rb|php|sh|bat|ps1|sql|toml|swift|dart|vue|svelte)$/i;
const MAX_ATTACHMENTS = 10;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

function handleFiles(fileList) {
  for (const file of fileList) {
    if (state.pendingFiles.length >= MAX_ATTACHMENTS) { showToast(`حداکثر ${MAX_ATTACHMENTS} پیوست در هر پیام.`); break; }
    if (file.size > MAX_FILE_BYTES) { showToast(`«${file.name}» بزرگ‌تر از ۵ مگابایت است.`); continue; }
    if (IMAGE_MIMES.includes(file.type)) {
      const r = new FileReader();
      r.onload = () => {
        state.pendingFiles.push({ kind: "image", name: file.name, mime: file.type, dataUrl: r.result });
        renderAttachBar();
      };
      r.readAsDataURL(file);
    } else if (file.type.startsWith("text/") || file.type === "application/json" || TEXT_EXT_RE.test(file.name)) {
      const r = new FileReader();
      r.onload = () => {
        state.pendingFiles.push({ kind: "text", name: file.name, mime: file.type || "text/plain", text: String(r.result).slice(0, 200000) });
        renderAttachBar();
      };
      r.readAsText(file);
    } else {
      showToast(`فایل «${file.name}» قابل ارسال نیست؛ فقط عکس یا فایل متنی/کد.`);
    }
  }
}

function renderAttachBar() {
  const bar = $("attachBar");
  bar.innerHTML = "";
  bar.classList.toggle("hidden", !state.pendingFiles.length);
  for (let i = 0; i < state.pendingFiles.length; i++) {
    const f = state.pendingFiles[i];
    const chip = document.createElement("span");
    chip.className = "attach-chip removable";
    chip.innerHTML = (f.kind === "image" ? "🖼 " : "📄 ") + escapeHtml(f.name);
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "✕";
    del.setAttribute("aria-label", `حذف ${f.name}`);
    del.addEventListener("click", () => {
      state.pendingFiles.splice(i, 1);
      renderAttachBar();
    });
    chip.appendChild(del);
    bar.appendChild(chip);
  }
}

function setStreamCount(delta) {
  state.activeStreams = Math.max(0, state.activeStreams + delta);
  const busy = state.activeStreams > 0;
  $("sendBtn").disabled = busy;
  $("stopBtn").classList.toggle("hidden", !busy);
}

function historyFor(modelTag) {
  return state.history.filter(
    (m) => m.role === "user" || !m.model || m.model === modelTag
  );
}

function textWithFiles(m) {
  let text = m.content;
  for (const f of m.attachments || []) {
    if (f.kind === "text" && f.text) {
      text += `\n\n--- فایل پیوست: ${f.name} ---\n\`\`\`\n${f.text}\n\`\`\``;
    }
  }
  return text;
}

function imagesOf(m) {
  return (m.attachments || []).filter((f) => f.kind === "image" && f.dataUrl);
}

function buildOpenAIMessages(modelTag) {
  return [
    { role: "system", content: SYSTEM_PROMPT },
    ...historyFor(modelTag).map((m) => {
      const images = imagesOf(m);
      if (!images.length) return { role: m.role, content: textWithFiles(m) };
      const parts = [{ type: "text", text: textWithFiles(m) }];
      for (const f of images) parts.push({ type: "image_url", image_url: { url: f.dataUrl } });
      return { role: m.role, content: parts };
    }),
  ];
}

function dataUrlParts(dataUrl) {
  const mime = (dataUrl.match(/^data:([^;]+);/) || [])[1] || "image/png";
  const data = dataUrl.split(",")[1] || "";
  return { mime, data };
}

function buildAnthropicMessages(modelTag) {
  return historyFor(modelTag).map((m) => {
    const images = imagesOf(m);
    if (!images.length) return { role: m.role, content: textWithFiles(m) };
    const blocks = [];
    for (const f of images) {
      const { mime, data } = dataUrlParts(f.dataUrl);
      blocks.push({ type: "image", source: { type: "base64", media_type: mime, data } });
    }
    blocks.push({ type: "text", text: textWithFiles(m) || " " });
    return { role: m.role, content: blocks };
  });
}

function buildGeminiContents(modelTag) {
  return historyFor(modelTag).map((m) => {
    const parts = [{ text: textWithFiles(m) }];
    for (const f of imagesOf(m)) {
      const { mime, data } = dataUrlParts(f.dataUrl);
      parts.push({ inline_data: { mime_type: mime, data } });
    }
    return { role: m.role === "assistant" ? "model" : "user", parts };
  });
}

async function sendMessage(text) {
  if ((!text && !state.pendingFiles.length) || !state.selected.length || state.activeStreams > 0) return;
  const attachments = state.pendingFiles.slice();
  state.history.push({ role: "user", content: text || "", ...(attachments.length ? { attachments } : {}) });
  addMessage("user", text, null, attachments, state.history.length - 1);
  state.pendingFiles = [];
  renderAttachBar();
  persistSession();

  const targets = state.selected.slice();
  state.controllers = [];

  await Promise.allSettled(targets.map((sel) => streamOne(sel)));
  persistSession();
  updateUsageChip();
  $("messages").scrollTop = $("messages").scrollHeight;
}

async function streamOne(sel) {
  const p = PROVIDERS[sel.pid];
  const tag = tagOf(sel);

  setStreamCount(1);
  const bubble = addMessage("assistant", "", tag);
  bubble.classList.add("typing");
  let acc = "";

  const controller = new AbortController();
  state.controllers.push(controller);

  const onDelta = (delta) => {
    acc += delta;
    bubble.innerHTML = `<div class="msg-tag">🤖 ${escapeHtml(friendlyTag(tag))}<button type="button" data-regen="${escapeHtml(tag)}" title="پاسخ دوباره از این مدل">🔄 دوباره</button></div>` + renderMarkdown(acc);
    wireCodeActions(bubble);
    $("messages").scrollTop = $("messages").scrollHeight;
  };

  try {
    await streamChat(p, sel, tag, controller, onDelta);
    if (!acc.trim()) acc = "⚠️ پاسخی دریافت نشد.";
    state.history.push({ role: "assistant", content: acc, model: tag });
  } catch (err) {
    if (err.name === "AbortError") {
      if (acc.trim()) state.history.push({ role: "assistant", content: acc + "\n\n⏹ متوقف شد.", model: tag });
      else bubble.innerHTML = `<div class="msg-tag">🤖 ${escapeHtml(friendlyTag(tag))}</div><p>⏹ متوقف شد.</p>`;
    } else {
      const msg = `❌ خطا در ارتباط با ${p.name} (${sel.model}): ${err.message}\n\nبررسی کن: آدرس Base URL، اعتبار API Key و دسترسی شبکه (CORS) سرویس.`;
      bubble.innerHTML = `<div class="msg-tag">🤖 ${escapeHtml(friendlyTag(tag))}</div>` + renderMarkdown(msg);
      state.history.push({ role: "assistant", content: msg, model: tag });
    }
  } finally {
    bubble.classList.remove("typing");
    setStreamCount(-1);
    state.controllers = state.controllers.filter((c) => c !== controller);
  }
}

async function readSSE(res, onData) {
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const events = buf.split("\n");
    buf = events.pop();
    for (const line of events) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice(5).trim();
      if (payload === "[DONE]") return;
      try { onData(JSON.parse(payload)); } catch { /* بخش ناقص را نادیده بگیر */ }
    }
  }
}

async function streamChat(p, sel, tag, controller, onDelta) {
  const key = state.keys[sel.pid] || "";
  const model = sel.model;

  if (p.type === "openai") {
    const url = p.custom ? providerBase(sel.pid) + "/chat/completions" : new URL(p.modelsUrl.replace(/\/models$/, "/chat/completions")).toString();
    const res = await fetch(url, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages: buildOpenAIMessages(tag), stream: true }),
    });
    if (!res.ok) throw new Error(await describeError(res));
    await readSSE(res, (j) => {
      const d = j.choices?.[0]?.delta?.content;
      if (d) onDelta(d);
    });
    return;
  }

  if (p.type === "anthropic") {
    const msgs = buildAnthropicMessages(tag).filter((m) => m.role !== "system");
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({ model, max_tokens: 8192, system: SYSTEM_PROMPT, messages: msgs, stream: true }),
    });
    if (!res.ok) throw new Error(await describeError(res));
    await readSSE(res, (j) => {
      if (j.type === "content_block_delta" && j.delta?.text) onDelta(j.delta.text);
    });
    return;
  }

  if (p.type === "gemini") {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(key)}`;
    const contents = buildGeminiContents(tag).filter((m) => m.role !== "system");
    const res = await fetch(url, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents,
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        generationConfig: { temperature: 0.7 },
      }),
    });
    if (!res.ok) throw new Error(await describeError(res));
    await readSSE(res, (j) => {
      const parts = j.candidates?.[0]?.content?.parts || [];
      for (const part of parts) if (part.text) onDelta(part.text);
    });
    return;
  }

  throw new Error("نوع ارائه‌دهنده پشتیبانی نمی‌شود.");
}

async function describeError(res) {
  let detail = `HTTP ${res.status}`;
  try {
    const data = await res.json();
    detail += ` — ${data.error?.message || data.message || JSON.stringify(data).slice(0, 200)}`;
  } catch { /* بدنه غیر JSON */ }
  if (res.status === 401 || res.status === 403) detail = `کلید API نامعتبر است (${detail})`;
  return detail;
}

/* ---------- ویرایش و ریجنریت پیام ---------- */

function renderAllMessages() {
  $("messages").innerHTML = "";
  state.history.forEach((m, i) => addMessage(m.role, m.content, m.model, m.attachments, i));
}

function editUserMessage(idx) {
  if (state.activeStreams) return;
  const m = state.history[idx];
  if (!m || m.role !== "user") return;
  $("promptInput").value = m.content;
  $("charCount").textContent = String(m.content.length);
  state.history = state.history.slice(0, idx);
  renderAllMessages();
  persistSession();
  $("promptInput").focus();
}

async function regenerate(tag) {
  if (state.activeStreams || !tag) return;
  let i = -1;
  for (let k = state.history.length - 1; k >= 0; k--) {
    if (state.history[k].role === "assistant" && state.history[k].model === tag) { i = k; break; }
  }
  if (i < 0) return;
  state.history.splice(i, 1);
  renderAllMessages();
  const [pid, model] = tag.split("::");
  await streamOne({ pid, model });
  persistSession();
  updateUsageChip();
}

/* ---------- اجرا و اصلاح خودکار (Agent Loop) ---------- */

function extractHtmlBlocks(content) {
  const parts = String(content).split(/```/);
  const blocks = [];
  for (let i = 1; i < parts.length; i += 2) {
    const nl = parts[i].indexOf("\n");
    const info = nl > -1 ? parts[i].slice(0, nl) : "";
    const code = nl > -1 ? parts[i].slice(nl + 1) : parts[i];
    const lang = info.trim().split(/\s/)[0].toLowerCase();
    if (lang === "html" || /<html|<!doctype/i.test(code)) blocks.push(code);
  }
  return blocks;
}

function lastHtmlFromHistory() {
  for (let i = state.history.length - 1; i >= 0; i--) {
    if (state.history[i].role !== "assistant") continue;
    const blocks = extractHtmlBlocks(state.history[i].content);
    if (blocks.length) return blocks[blocks.length - 1];
  }
  return null;
}

function captureConsoleErrors(html, timeoutMs = 4000) {
  return new Promise((resolve) => {
    const errors = [];
    const hook = `<script>(function(){function send(t,m){try{parent.postMessage({__aibuilder:1,type:t,message:String(m)},"*")}catch(e){}}window.onerror=function(msg,src,line,col){send("error",msg+" ("+(line||"?")+":"+(col||"?")+")")};var oe=console.error;console.error=function(){send("error",[].slice.call(arguments).map(String).join(" "));oe&&oe.apply(console,arguments)};window.addEventListener("unhandledrejection",function(e){send("error","Unhandled promise rejection: "+e.reason)})})()</script>`;
    const injected = /<head[^>]*>/i.test(html)
      ? html.replace(/<head[^>]*>/i, (m) => m + hook)
      : hook + html;
    const blob = new Blob([injected], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const iframe = document.createElement("iframe");
    iframe.sandbox = "allow-scripts";
    iframe.style.cssText = "position:fixed;width:1024px;height:768px;left:-9999px;top:0;visibility:hidden;";
    const onMsg = (e) => {
      if (e.data && e.data.__aibuilder && e.data.type === "error") errors.push(e.data.message);
    };
    window.addEventListener("message", onMsg);
    iframe.src = url;
    document.body.appendChild(iframe);
    setTimeout(() => {
      window.removeEventListener("message", onMsg);
      iframe.remove();
      URL.revokeObjectURL(url);
      resolve([...new Set(errors)].slice(0, 10));
    }, timeoutMs);
  });
}

async function agentFixLoop(maxRounds = 3) {
  for (let round = 1; round <= maxRounds; round++) {
    if (state.activeStreams) return;
    const html = lastHtmlFromHistory();
    if (!html) { showToast("کد HTML برای اجرای خودکار پیدا نشد."); return; }
    showToast(`🧪 اجرای خودکار — دور ${round}…`);
    const errors = await captureConsoleErrors(html);
    if (!errors.length) { showToast("✅ اجرا بدون خطا بود."); return; }
    if (round === maxRounds) { showToast(`⚠️ پس از ${maxRounds} دور، هنوز ${errors.length} خطا باقی مانده است.`); return; }
    showToast(`⚠️ ${errors.length} خطا — درخواست اصلاح از مدل…`);
    await sendMessage(
      `در اجرای کد HTML این خطاها در کنسول رخ داده است:\n\n${errors.map((e) => `- ${e}`).join("\n")}\n\nکد را اصلاح کن و نسخه‌ی کامل اصلاح‌شده را دوباره بده.`
    );
  }
}

/* ---------- شمارنده توکن و هزینه (تخمینی) ---------- */

const PRICING = {
  "gpt-4o-mini": { in: 0.15, out: 0.6 },
  "gpt-4o": { in: 2.5, out: 10 },
  "gpt-4.1-mini": { in: 0.4, out: 1.6 },
  "gpt-4.1": { in: 2, out: 8 },
  "o3": { in: 2, out: 8 },
  "o4-mini": { in: 1.1, out: 4.4 },
  "claude-opus-4": { in: 15, out: 75 },
  "claude-sonnet-4": { in: 3, out: 15 },
  "claude-3-7-sonnet": { in: 3, out: 15 },
  "claude-3-5-haiku": { in: 0.8, out: 4 },
  "gemini-2.5-pro": { in: 1.25, out: 10 },
  "gemini-2.5-flash": { in: 0.3, out: 2.5 },
  "gemini-2.0-flash": { in: 0.1, out: 0.4 },
  "deepseek-chat": { in: 0.27, out: 1.1 },
  "deepseek-reasoner": { in: 0.55, out: 2.2 },
  "grok-4": { in: 3, out: 15 },
  "grok-3": { in: 3, out: 15 },
  "mistral-large": { in: 2, out: 6 },
  "codestral": { in: 0.3, out: 0.9 },
  "llama-3.3-70b": { in: 0.59, out: 0.79 },
  "qwen-2.5-32b": { in: 0.4, out: 0.4 },
  "llama-4-maverick": { in: 0.27, out: 0.85 },
  "command-a": { in: 2.5, out: 10 },
  "command-r-plus": { in: 2.5, out: 10 },
};

function estimateTokens(text) {
  return Math.ceil((text || "").length / 3.5);
}

function fmtTok(n) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);
}

function priceFor(model) {
  const m = (model || "").toLowerCase();
  for (const key of Object.keys(PRICING)) {
    if (m.includes(key)) return PRICING[key];
  }
  return null;
}

function updateUsageChip() {
  const chip = $("usageChip");
  const assistantMsgs = state.history.filter((m) => m.role === "assistant");
  if (!state.history.length) { chip.classList.add("hidden"); return; }
  const inText = state.history
    .filter((m) => m.role === "user")
    .map((m) => m.content + (m.attachments || []).map((f) => f.text || "").join(""))
    .join("\n");
  const inTok = estimateTokens(SYSTEM_PROMPT + inText);
  const outTok = assistantMsgs.reduce((s, m) => s + estimateTokens(m.content), 0);
  const models = [...new Set(assistantMsgs.filter((m) => m.model).map((m) => m.model.split("::")[1]))];
  let cost = null;
  for (const mm of models) {
    const p = priceFor(mm);
    if (p) cost = (cost || 0) + (inTok * p.in + outTok * p.out) / 1e6;
  }
  let text = `≈ ${fmtTok(inTok + outTok)} توکن`;
  if (cost != null) text += ` • ≈ $${cost.toFixed(cost < 0.1 ? 4 : 2)}`;
  else if (models.length) text += " • هزینه برخی مدل‌ها نامشخص";
  chip.textContent = text;
  chip.classList.remove("hidden");
}

/* ---------- کامند پالت ---------- */

let paletteIdx = 0;

function paletteActions() {
  return [
    { label: "💬 گفتگوی جدید", fn: () => startNewChat() },
    { label: "🧰 باز کردن Workspace (ادیتور زنده)", fn: () => openWorkspace() },
    { label: "⬇ دانلود ZIP پروژه", fn: () => downloadProjectZip() },
    { label: "🔁 اجرا و اصلاح خودکار کد", fn: () => { if (state.activeStreams) { showToast("استریم فعال است."); return; } agentFixLoop(); } },
    { label: "📜 تاریخچه گفتگوها", fn: () => openHistory() },
    { label: "⬇ خروجی Markdown گفتگو", fn: () => exportConversation() },
    { label: "⚙️ تنظیمات مدل و کلید", fn: () => { renderModelList(); updateSelectedCount(); showStep("stepModel"); } },
    { label: "🗑 پاک کردن گفتگوی فعلی", fn: () => clearCurrentChat() },
    { label: "🎨 تغییر تم روشن/تیره", fn: () => applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light") },
  ];
}

function openPalette() {
  $("paletteModal").classList.remove("hidden");
  $("paletteInput").value = "";
  paletteIdx = 0;
  renderPalette("");
  $("paletteInput").focus();
}

function closePalette() {
  $("paletteModal").classList.add("hidden");
}

function renderPalette(q) {
  const list = $("paletteList");
  const actions = paletteActions().filter((a) => a.label.toLowerCase().includes(q.toLowerCase()));
  list.innerHTML = "";
  if (!actions.length) { list.innerHTML = `<div class="model-empty">دستوری پیدا نشد.</div>`; return; }
  paletteIdx = Math.min(paletteIdx, actions.length - 1);
  actions.forEach((a, i) => {
    const item = document.createElement("div");
    item.className = "palette-item" + (i === paletteIdx ? " active" : "");
    item.textContent = a.label;
    item.addEventListener("click", () => { closePalette(); a.fn(); });
    item.addEventListener("mousemove", () => { if (paletteIdx !== i) { paletteIdx = i; renderPalette($("paletteInput").value); } });
    list.appendChild(item);
  });
  list._actions = actions;
}

function runPaletteCurrent() {
  const actions = $("paletteList")._actions || [];
  const a = actions[paletteIdx];
  if (!a) return;
  closePalette();
  a.fn();
}

/* ---------- اتصال رویدادها ---------- */

function init() {
  applyTheme(localStorage.getItem("ai-builder-theme") || "dark");
  fillProviderSelect();

  const saved = loadSettings();
  state.selected = Array.isArray(saved.selected) ? saved.selected : [];
  state.customBase = saved.customBase || "";
  state.keys = saved.keys || {};

  if (state.selected.length) {
    const first = state.selected[0];
    if (PROVIDERS[first.pid]) $("providerSelect").value = first.pid;
  }

  $("customBase").value = state.customBase;
  $("customBase").addEventListener("input", () => {
    state.customBase = $("customBase").value.trim();
    saveSettings();
  });

  $("providerSelect").addEventListener("change", () => {
    $("customBaseWrap").classList.toggle("hidden", !PROVIDERS[$("providerSelect").value].custom);
    loadModels();
  });

  $("themeToggle").addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
  });

  $("reloadModelsBtn").addEventListener("click", loadModels);
  $("modelSearch").addEventListener("input", renderModelList);

  $("toKeyBtn").addEventListener("click", () => { renderKeyInputs(); showStep("stepKey"); });
  $("backToModelBtn").addEventListener("click", () => showStep("stepModel"));
  $("startChatBtn").addEventListener("click", startChat);
  $("changeSetupBtn").addEventListener("click", () => { renderModelList(); updateSelectedCount(); showStep("stepModel"); });
  $("openSettingsBtn").addEventListener("click", () => { renderModelList(); updateSelectedCount(); showStep("stepModel"); });

  $("clearChatBtn").addEventListener("click", clearCurrentChat);

  $("historyBtn").addEventListener("click", openHistory);
  $("closeHistoryBtn").addEventListener("click", closeHistory);
  $("historyModal").addEventListener("click", (e) => { if (e.target === $("historyModal")) closeHistory(); });
  $("newChatBtn").addEventListener("click", startNewChat);
  $("exportBtn").addEventListener("click", exportConversation);

  $("historyList").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    if (btn.dataset.action === "open") openSession(btn.dataset.id);
    else if (btn.dataset.action === "delete") deleteSession(btn.dataset.id);
  });

  $("chatForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = $("promptInput").value.trim();
    if (!text && !state.pendingFiles.length) return;
    $("promptInput").value = "";
    $("charCount").textContent = "0";
    await sendMessage(text);
    if ($("agentToggle").checked) await agentFixLoop();
  });

  $("messages").addEventListener("click", (e) => {
    const edit = e.target.closest("button[data-edit]");
    if (edit) { editUserMessage(Number(edit.dataset.edit)); return; }
    const regen = e.target.closest("button[data-regen]");
    if (regen) regenerate(regen.dataset.regen);
  });

  $("workspaceBtn").addEventListener("click", openWorkspace);
  $("closeWorkspaceBtn").addEventListener("click", closeWorkspace);
  $("workspaceModal").addEventListener("click", (e) => { if (e.target === $("workspaceModal")) closeWorkspace(); });
  $("wsAddFileBtn").addEventListener("click", () => {
    const name = prompt("نام فایل جدید:", "new-file.html");
    if (!name || !name.trim()) return;
    addToProject(name.trim(), "");
    wsActive = name.trim();
    renderWsFileList();
    loadWsFile();
  });
  $("wsZipBtn").addEventListener("click", downloadProjectZip);
  $("wsSendBtn").addEventListener("click", sendProjectToModel);
  $("wsFileName").addEventListener("change", () => {
    const newName = $("wsFileName").value.trim();
    const f = state.project.find((x) => x.name === wsActive);
    if (!f || !newName || state.project.some((x) => x.name === newName && x !== f)) return;
    f.name = newName;
    wsActive = newName;
    saveProject();
    renderWsFileList();
    refreshWsPreview();
  });
  $("wsEditor").addEventListener("input", () => {
    clearTimeout(wsSaveTimer);
    wsSaveTimer = setTimeout(() => {
      const f = state.project.find((x) => x.name === wsActive);
      if (f) f.content = $("wsEditor").value;
      saveProject();
      refreshWsPreview();
    }, 400);
  });

  $("paletteInput").addEventListener("input", () => { paletteIdx = 0; renderPalette($("paletteInput").value); });
  $("paletteInput").addEventListener("keydown", (e) => {
    const actions = $("paletteList")._actions || [];
    if (e.key === "ArrowDown") { e.preventDefault(); paletteIdx = (paletteIdx + 1) % Math.max(actions.length, 1); renderPalette($("paletteInput").value); }
    else if (e.key === "ArrowUp") { e.preventDefault(); paletteIdx = (paletteIdx - 1 + actions.length) % Math.max(actions.length, 1); renderPalette($("paletteInput").value); }
    else if (e.key === "Enter") { e.preventDefault(); runPaletteCurrent(); }
  });

  $("attachBtn").addEventListener("click", () => $("fileInput").click());
  $("fileInput").addEventListener("change", () => {
    handleFiles($("fileInput").files);
    $("fileInput").value = "";
  });

  const dropZone = $("chatForm");
  dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("dragover"); });
  dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
    if (e.dataTransfer?.files?.length) handleFiles(e.dataTransfer.files);
  });

  $("promptInput").addEventListener("paste", (e) => {
    const files = e.clipboardData?.files;
    if (files?.length) {
      e.preventDefault();
      handleFiles(files);
    }
  });

  $("promptInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      $("chatForm").requestSubmit();
    }
  });

  $("promptInput").addEventListener("input", () => {
    $("charCount").textContent = String($("promptInput").value.length);
  });

  $("stopBtn").addEventListener("click", () => {
    state.controllers.forEach((c) => c.abort());
  });

  $("closePreviewBtn").addEventListener("click", closePreview);
  $("previewModal").addEventListener("click", (e) => { if (e.target === $("previewModal")) closePreview(); });
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if ($("paletteModal").classList.contains("hidden")) openPalette();
      else closePalette();
      return;
    }
    if (e.key !== "Escape") return;
    closePreview();
    closeHistory();
    closePalette();
    closeWorkspace();
  });

  state.project = loadProject();

  $("customBaseWrap").classList.toggle("hidden", !PROVIDERS[$("providerSelect").value].custom);
  loadModels();
  updateSelectedCount();

  if (state.selected.length) {
    renderKeyInputs();
    const names = [...new Set(state.selected.map((s) => PROVIDERS[s.pid].name))].join(" + ");
    $("statusChip").classList.remove("hidden");
    $("statusText").textContent = `${names} • ${state.selected.length} مدل`;
  }

  const { sessions, currentId } = loadSessions();
  const cur = sessions.find((s) => s.id === currentId);
  if (cur && cur.messages.length) {
    state.sessionId = cur.id;
    state.history = cur.messages;
  }
}

document.addEventListener("DOMContentLoaded", init);
