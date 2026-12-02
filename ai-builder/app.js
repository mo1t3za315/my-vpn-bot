/* AI Builder — انتخاب مدل، ورود API Key و چت برای ساخت سایت/اپلیکیشن */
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

const STORAGE_KEY = "ai-builder-settings-v1";

/* ---------- وضعیت برنامه ---------- */

const state = {
  provider: null,
  model: null,
  apiKey: null,
  customBase: "",
  models: [],
  history: [],
  controller: null,
  busy: false,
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

function saveSettings() {
  const data = { provider: state.provider, model: state.model, customBase: state.customBase };
  if ($("rememberKey").checked && state.apiKey) data.apiKey = state.apiKey;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadSettings() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; }
}

function providerBase() {
  if (state.provider === "custom") return (state.customBase || "").replace(/\/+$/, "");
  return "";
}

/* ---------- رندر پیام‌ها (Markdown سبک) ---------- */

function renderMarkdown(text) {
  const parts = text.split(/```/);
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
  const key = state.apiKey || "";
  try {
    if (p.type === "openai") {
      const url = p.custom ? providerBase() + "/models" : p.modelsUrl;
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

function renderModelList() {
  const list = $("modelList");
  const q = $("modelSearch").value.trim().toLowerCase();
  const filtered = q ? state.models.filter((m) => m.toLowerCase().includes(q)) : state.models;
  list.innerHTML = "";
  if (!filtered.length) {
    list.innerHTML = `<div class="model-empty">مدلی پیدا نشد.</div>`;
    return;
  }
  for (const m of filtered) {
    const item = document.createElement("div");
    item.className = "model-item" + (m === state.model ? " selected" : "");
    item.setAttribute("role", "option");
    item.innerHTML = `<span class="m-id">${escapeHtml(m)}</span><span class="m-badge">انتخاب</span>`;
    item.addEventListener("click", () => {
      state.model = m;
      renderModelList();
      $("toKeyBtn").disabled = false;
    });
    list.appendChild(item);
  }
}

/* ---------- مرحله ۲: کلید ---------- */

function showStep(id) {
  for (const s of ["stepModel", "stepKey", "stepChat"]) $(s).classList.add("hidden");
  $(id).classList.remove("hidden");
  window.scrollTo({ top: 0 });
}

function keyError(msg) {
  const el = $("keyError");
  el.textContent = msg;
  el.classList.toggle("hidden", !msg);
}

async function startChat() {
  keyError("");
  const key = $("apiKeyInput").value.trim();
  const pid = $("providerSelect").value;
  const p = PROVIDERS[pid];
  if (!key) { keyError("لطفاً API Key را وارد کنید."); return; }
  if (p.custom && !$("customBase").value.trim()) { keyError("برای سرویس سفارشی، Base URL الزامی است."); return; }

  state.apiKey = key;
  state.provider = pid;
  state.customBase = $("customBase").value.trim();
  saveSettings();

  if (!state.model) { keyError("ابتدا یک مدل انتخاب کنید."); showStep("stepModel"); return; }

  $("statusChip").classList.remove("hidden");
  $("statusText").textContent = `${p.name} • ${state.model}`;
  $("chatModelName").textContent = `${p.name} • ${state.model}`;
  showStep("stepChat");
  $("messages").innerHTML = "";
  if (!state.history.length) {
    addMessage("assistant", "سلام! 👋 من آماده‌ام.\nچه چیزی برایت بسازم؟ مثلاً بنویس: «یک وب‌سایت رزومه شخصی مدرن بساز» یا «یک اپلیکیشن توتو با جاوااسکریپت بساز».");
  } else {
    state.history.forEach((m) => addMessage(m.role, m.content, true));
  }
  $("promptInput").focus();
}

/* ---------- مرحله ۳: چت ---------- */

function addMessage(role, content, skipRender) {
  const wrap = document.createElement("div");
  wrap.className = `msg ${role}`;
  if (role === "assistant" && !skipRender) {
    wrap.innerHTML = renderMarkdown(content);
    wireCodeActions(wrap);
  } else {
    wrap.textContent = content;
  }
  $("messages").appendChild(wrap);
  $("messages").scrollTop = $("messages").scrollHeight;
  return wrap;
}

function setBusy(busy) {
  state.busy = busy;
  $("sendBtn").disabled = busy;
  $("stopBtn").classList.toggle("hidden", !busy);
}

function buildApiMessages() {
  return [{ role: "system", content: SYSTEM_PROMPT }, ...state.history];
}

async function sendMessage(text) {
  if (state.busy || !text) return;
  state.history.push({ role: "user", content: text });
  addMessage("user", text);

  const p = PROVIDERS[state.provider];
  setBusy(true);
  state.controller = new AbortController();

  const bubble = addMessage("assistant", "");
  bubble.classList.add("typing");
  let acc = "";

  const onDelta = (delta) => {
    acc += delta;
    bubble.innerHTML = renderMarkdown(acc);
    wireCodeActions(bubble);
    $("messages").scrollTop = $("messages").scrollHeight;
  };

  try {
    const finish = await streamChat(p, onDelta);
    bubble.classList.remove("typing");
    if (!acc.trim()) acc = "⚠️ پاسخی دریافت نشد.";
    state.history.push({ role: "assistant", content: acc });
  } catch (err) {
    bubble.classList.remove("typing");
    if (err.name === "AbortError") {
      acc += "\n\n⏹ متوقف شد.";
      if (acc.trim()) state.history.push({ role: "assistant", content: acc });
    } else {
      const msg = `❌ خطا در ارتباط با ${p.name}: ${err.message}\n\nبررسی کن: آدرس Base URL، اعتبار API Key و دسترسی شبکه (CORS) سرویس.`;
      bubble.innerHTML = renderMarkdown(msg);
    }
  } finally {
    setBusy(false);
    state.controller = null;
    $("messages").scrollTop = $("messages").scrollHeight;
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

async function streamChat(p, onDelta) {
  const key = state.apiKey;
  const model = state.model;

  if (p.type === "openai") {
    const url = p.custom ? providerBase() + "/chat/completions" : new URL(p.modelsUrl.replace(/\/models$/, "/chat/completions")).toString();
    const res = await fetch(url, {
      method: "POST",
      signal: state.controller.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages: buildApiMessages(), stream: true }),
    });
    if (!res.ok) throw new Error(await describeError(res));
    await readSSE(res, (j) => {
      const d = j.choices?.[0]?.delta?.content;
      if (d) onDelta(d);
    });
    return;
  }

  if (p.type === "anthropic") {
    const msgs = state.history.map(({ role, content }) => ({ role, content }));
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: state.controller.signal,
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
    const contents = state.history.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    const res = await fetch(url, {
      method: "POST",
      signal: state.controller.signal,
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

function updateKeyHint() {
  const p = PROVIDERS[$("providerSelect").value];
  $("keyProviderName").textContent = p.name;
  $("keyHint").innerHTML = p.keyUrl
    ? `برای دریافت کلید به <a href="${p.keyUrl}" target="_blank" rel="noopener">پنل ${escapeHtml(p.name)}</a> برو.`
    : "کلید سرویس خود را از پنل ارائه‌دهنده دریافت کن.";
}

function init() {
  fillProviderSelect();

  const saved = loadSettings();
  if (saved.provider && PROVIDERS[saved.provider]) {
    $("providerSelect").value = saved.provider;
    state.model = saved.model || null;
    state.customBase = saved.customBase || "";
    state.apiKey = saved.apiKey || null;
    if (saved.apiKey) $("rememberKey").checked = true;
  }

  $("providerSelect").addEventListener("change", () => {
    $("customBaseWrap").classList.toggle("hidden", !PROVIDERS[$("providerSelect").value].custom);
    if (state.provider !== $("providerSelect").value) state.model = null;
    $("toKeyBtn").disabled = !state.model;
    updateKeyHint();
    loadModels();
  });

  $("customBase").value = state.customBase || "";
  $("customBase").addEventListener("input", () => { state.customBase = $("customBase").value.trim(); });
  $("reloadModelsBtn").addEventListener("click", loadModels);
  $("modelSearch").addEventListener("input", renderModelList);

  $("toKeyBtn").addEventListener("click", () => { updateKeyHint(); showStep("stepKey"); });
  $("backToModelBtn").addEventListener("click", () => showStep("stepModel"));

  $("toggleKeyBtn").addEventListener("click", () => {
    const inp = $("apiKeyInput");
    inp.type = inp.type === "password" ? "text" : "password";
    $("toggleKeyBtn").textContent = inp.type === "password" ? "نمایش" : "پنهان";
  });

  $("startChatBtn").addEventListener("click", startChat);
  $("changeSetupBtn").addEventListener("click", () => showStep("stepModel"));
  $("openSettingsBtn").addEventListener("click", () => showStep("stepModel"));

  $("clearChatBtn").addEventListener("click", () => {
    state.history = [];
    $("messages").innerHTML = "";
    addMessage("assistant", "گفتگو پاک شد. ✨ چه چیزی برایت بسازم؟");
  });

  $("chatForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = $("promptInput").value.trim();
    if (!text) return;
    $("promptInput").value = "";
    $("charCount").textContent = "0";
    sendMessage(text);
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

  $("stopBtn").addEventListener("click", () => { if (state.controller) state.controller.abort(); });

  $("closePreviewBtn").addEventListener("click", closePreview);
  $("previewModal").addEventListener("click", (e) => { if (e.target === $("previewModal")) closePreview(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePreview(); });

  if (PROVIDERS[$("providerSelect").value].custom) $("customBaseWrap").classList.remove("hidden");
  updateKeyHint();
  loadModels();

  if (state.model) $("toKeyBtn").disabled = false;
  if (state.apiKey && state.model) {
    $("apiKeyInput").value = state.apiKey;
    $("statusChip").classList.remove("hidden");
    $("statusText").textContent = `${PROVIDERS[state.provider].name} • ${state.model}`;
    startChat();
  }
}

document.addEventListener("DOMContentLoaded", init);
