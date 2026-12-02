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
  if (!state.history.length) return;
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
  closeHistory();
  showStep("stepChat");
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
      const lang = (nl > -1 ? parts[i].slice(0, nl) : "").trim().toLowerCase();
      const code = nl > -1 ? parts[i].slice(nl + 1) : parts[i];
      html += buildCodeBlock(code.replace(/\n$/, ""), lang);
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

function buildCodeBlock(code, lang) {
  const id = `code-${++codeCounter}`;
  const isHtml = lang === "html" || (!lang && /<html|<!doctype/i.test(code));
  const safe = escapeHtml(code);
  const label = lang || "code";
  const previewBtn = isHtml ? `<button type="button" data-action="preview" data-target="${id}">👁 پیش‌نمایش</button>` : "";
  return `
    <div class="code-block">
      <div class="code-head">
        <span>${escapeHtml(label)}</span>
        <span class="actions">
          ${previewBtn}
          <button type="button" data-action="download" data-target="${id}">⬇ دانلود</button>
          <button type="button" data-action="copy" data-target="${id}">📋 کپی</button>
        </span>
      </div>
      <pre><code id="${id}" data-lang="${escapeHtml(label)}" data-raw="${escapeHtml(code)}">${safe}</code></pre>
    </div>`;
}

function wireCodeActions(container) {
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
    }
  });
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
    state.history.forEach((m) => addMessage(m.role, m.content, m.model));
  }
  $("promptInput").focus();
}

/* ---------- مرحله ۳: چت ---------- */

function addMessage(role, content, modelTag, attachments) {
  const wrap = document.createElement("div");
  wrap.className = `msg ${role}`;
  if (role === "assistant") {
    let inner = "";
    if (modelTag) inner += `<div class="msg-tag">🤖 ${escapeHtml(friendlyTag(modelTag))}</div>`;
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
    wrap.innerHTML = inner;
  }
  $("messages").appendChild(wrap);
  $("messages").scrollTop = $("messages").scrollHeight;
  return wrap;
}

/* ---------- پیوست‌ها (فایل و عکس) ---------- */

const IMAGE_MIMES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const TEXT_EXT_RE = /\.(txt|md|markdown|json|csv|tsv|xml|ya?ml|ini|cfg|conf|env|log|html?|css|js|jsx|ts|tsx|py|java|kt|c|h|cpp|cs|go|rs|rb|php|sh|bat|ps1|sql|toml|swift|dart|vue|svelte)$/i;
const MAX_ATTACHMENTS = 6;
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
  addMessage("user", text, null, attachments);
  state.pendingFiles = [];
  renderAttachBar();
  persistSession();

  const targets = state.selected.slice();
  state.controllers = [];

  await Promise.allSettled(targets.map((sel) => streamOne(sel)));
  persistSession();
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
    bubble.innerHTML = `<div class="msg-tag">🤖 ${escapeHtml(friendlyTag(tag))}</div>` + renderMarkdown(acc);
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

  $("clearChatBtn").addEventListener("click", () => {
    state.history = [];
    persistSession();
    $("messages").innerHTML = "";
    addGreeting();
    showToast("گفتگوی فعلی پاک شد.");
  });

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

  $("chatForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = $("promptInput").value.trim();
    if (!text && !state.pendingFiles.length) return;
    $("promptInput").value = "";
    $("charCount").textContent = "0";
    sendMessage(text);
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
    if (e.key !== "Escape") return;
    closePreview();
    closeHistory();
  });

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
