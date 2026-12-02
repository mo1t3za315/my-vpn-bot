/* mo1t3za conf — سازنده و اسکنر کانفیگ */
"use strict";

const $ = (id) => document.getElementById(id);

const FIELDS = ["privateKey", "publicKey", "presharedKey", "address4", "address6", "dnsServers", "mtu", "endpoint", "keepalive", "allowedIps", "serverPub", "Jc", "Jmin", "Jmax", "S1", "S2", "H1", "H2", "H3", "H4"];

const CF_PEER_PUB = "bmXOC+F1FxEMF9dyiK2H5/1SUtzH0JuVo51h2wPfgyo=";

const WARP_RANGES = ["162.159.192.0/24", "162.159.193.0/24", "188.114.96.0/24", "188.114.97.0/24"];
const WARP_PORTS = [500, 854, 859, 864, 878, 880, 890, 891, 894, 903, 908, 928, 934, 939, 942, 943, 945, 946, 955, 968, 987, 988, 1002, 1010, 1014, 1018, 1070, 1074, 1180, 1387, 1701, 1843, 2371, 2408, 2506, 3138, 3476, 3581, 3854, 4177, 4198, 4233, 4500, 5279];

function randomIPv6Warp() {
  const h = () => Math.floor(Math.random() * 65536).toString(16).padStart(4, "0");
  return `fd01:5ca1:ab1e:${h()}:${h()}:${h()}:${h()}:${h()}/128`;
}

function randomEndpoint() {
  const range = WARP_RANGES[Math.floor(Math.random() * WARP_RANGES.length)];
  const [base, mask] = range.split("/").map(Number);
  const octets = base.split(".").map(Number);
  const hostBits = 32 - mask;
  const offset = 1 + Math.floor(Math.random() * (2 ** hostBits - 2));
  const ip = [...octets.slice(0, mask / 8)];
  for (let i = mask / 8; i < 4; i++) ip.push((offset >> (8 * (3 - i))) & 255);
  const port = WARP_PORTS[Math.floor(Math.random() * WARP_PORTS.length)];
  return `${ip.join(".")}:${port}`;
}

/* ---------- پریست‌ها ---------- */

const PRESETS = {
  "wg-standard": {
    type: "wg", name: "WireGuard — استاندارد",
    hint: "یک سرور WireGuard معمولی؛ Endpoint را با IP/پورت سرور خودت عوض کن.",
    v: { address4: "10.0.0.2/32", address6: "", dnsServers: "1.1.1.1, 1.0.0.1", mtu: "1420", keepalive: "25", allowedIps: "0.0.0.0/0, ::/0", endpoint: "YOUR_SERVER_IP:51820", serverPub: "" },
  },
  "wg-gaming": {
    type: "wg", name: "WireGuard — کم‌تاخیر / گیمینگ",
    hint: "DNS گوگل و Keepalive کم برای پاسخ سریع‌تر.",
    v: { address4: "10.7.0.2/32", address6: "", dnsServers: "8.8.8.8, 8.8.4.4", mtu: "1420", keepalive: "15", allowedIps: "0.0.0.0/0, ::/0", endpoint: "YOUR_SERVER_IP:51820", serverPub: "" },
  },
  "wg-split": {
    type: "wg", name: "WireGuard — تونل بخشی (Split Tunnel)",
    hint: "فقط ترافیک خصوصی/مدیریتی از تونل رد می‌شود؛ اینترنت عادی مستقیم می‌رود.",
    v: { address4: "10.100.0.2/32", address6: "", dnsServers: "1.1.1.1", mtu: "1420", keepalive: "25", allowedIps: "10.0.0.0/8, 192.168.0.0/16, 172.16.0.0/12", endpoint: "YOUR_SERVER_IP:51820", serverPub: "" },
  },
  "warp-default": {
    type: "warp", name: "Warp — پیش‌فرض کلاودفلر",
    hint: "پارامترهای فابریک Warp با Peer Key رسمی کلودفلر.",
    v: { address4: "172.16.0.2/32", address6: randomIPv6Warp(), dnsServers: "1.1.1.1, 1.0.0.1", mtu: "1280", keepalive: "5", allowedIps: "0.0.0.0/0, ::/0", endpoint: "engage.cloudflareclient.com:2408", serverPub: CF_PEER_PUB },
  },
  "warp-plus-port": {
    type: "warp", name: "Warp — پورت جایگزین (Passes فیلتر)",
    hint: "Endpoint تصادفی از رنج‌های واقعی کلاودفلر با پورت‌های غیر ۲۴۰۸؛ با اسکنر بهترین را پیدا کن.",
    v: { address4: "172.16.0.2/32", address6: randomIPv6Warp(), dnsServers: "1.1.1.1, 1.0.0.1", mtu: "1280", keepalive: "5", allowedIps: "0.0.0.0/0, ::/0", endpoint: randomEndpoint(), serverPub: CF_PEER_PUB },
  },
  "az-light": {
    type: "amnezia", name: "AmneziaWG — ضد فیلتر سبک",
    hint: "Junk کم؛ مصرف اینترنت نزدیک به عادی و پینگ پایین.",
    v: { address4: "10.8.1.2/32", address6: "", dnsServers: "1.1.1.1, 1.0.0.1", mtu: "1420", keepalive: "25", allowedIps: "0.0.0.0/0, ::/0", endpoint: "YOUR_SERVER_IP:51820", serverPub: "", Jc: "4", Jmin: "40", Jmax: "70", S1: "15", S2: "80" },
  },
  "az-hard": {
    type: "amnezia", name: "AmneziaWG — ضد فیلتر شدید",
    hint: "Junk سنگین برای عبور از DPI های سختگیر؛ کمی پهنای باند بیشتر مصرف می‌کند.",
    v: { address4: "10.8.1.2/32", address6: "", dnsServers: "1.1.1.1, 1.0.0.1", mtu: "1340", keepalive: "25", allowedIps: "0.0.0.0/0, ::/0", endpoint: "YOUR_SERVER_IP:51820", serverPub: "", Jc: "12", Jmin: "50", Jmax: "1000", S1: "68", S2: "149" },
  },
  "az-mobile": {
    type: "amnezia", name: "AmneziaWG — موبایل / دیتا",
    hint: "MTU پایین برای شبکه‌های موبایل ناپایدار + Junk متوسط.",
    v: { address4: "10.8.1.2/32", address6: "", dnsServers: "1.1.1.1, 8.8.8.8", mtu: "1280", keepalive: "15", allowedIps: "0.0.0.0/0, ::/0", endpoint: "YOUR_SERVER_IP:51820", serverPub: "", Jc: "6", Jmin: "45", Jmax: "120", S1: "30", S2: "100" },
  },
};

const state = { presetId: "warp-default", scanning: false, scanControllers: [], scanner: null };

/* ---------- ابزار ---------- */

function showToast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add("hidden"), 2400);
}

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function randInt(min, max) {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return min + (arr[0] % (max - min + 1));
}

function fillAmneziaRandom() {
  $("Jc").value = String(randInt(3, 12));
  $("Jmin").value = String(randInt(30, 50));
  $("Jmax").value = String(randInt(Number($("Jmin").value) + 10, 1000));
  $("S1").value = String(randInt(10, 80));
  $("S2").value = String(randInt(50, 200));
  randomizeH();
}

function randomizeH() {
  const set = new Set();
  while (set.size < 4) set.add(randInt(5, 2_147_483_000));
  [...set].forEach((v, i) => $(`H${i + 1}`).value = String(v));
}

/* ---------- سازنده ---------- */

function applyPreset(pid, { regenKeys = false } = {}) {
  const p = PRESETS[pid];
  if (!p) return;
  state.presetId = pid;
  $("presetSelect").value = pid;
  $("confType").value = p.type;
  $("presetHint").textContent = `💡 ${p.hint}`;
  for (const [k, v] of Object.entries(p.v)) {
    const el = $(k);
    if (el) el.value = v;
  }
  if (regenKeys || !$("privateKey").value) {
    $("privateKey").value = wgGeneratePrivateKey();
  }
  if (p.type === "amnezia") fillAmneziaRandom();
  $("amneziaBlock").classList.toggle("hidden", p.type !== "amnezia");
  syncPublicKey();
  buildConf();
}

function syncPublicKey() {
  const priv = $("privateKey").value.trim();
  if (!priv) { $("publicKey").value = ""; return; }
  try {
    $("publicKey").value = wgPublicKeyFromPrivate(priv);
  } catch {
    $("publicKey").value = "⚠ کلید نامعتبر";
  }
}

function buildConf() {
  const type = $("confType").value;
  const g = (id) => $(id).value.trim();
  const lines = [`# mo1t3za conf — ${PRESETS[state.presetId]?.name || type}`, `# generated by mo1t3za conf`, "", "[Interface]"];
  if (g("privateKey")) lines.push(`PrivateKey = ${g("privateKey")}`);
  const addrs = [g("address4"), g("address6")].filter(Boolean).join(", ");
  if (addrs) lines.push(`Address = ${addrs}`);
  if (g("dnsServers")) lines.push(`DNS = ${g("dnsServers")}`);
  if (g("mtu")) lines.push(`MTU = ${g("mtu")}`);
  if (type === "amnezia") {
    for (const k of ["Jc", "Jmin", "Jmax", "S1", "S2", "H1", "H2", "H3", "H4"]) {
      if (g(k)) lines.push(`${k} = ${g(k)}`);
    }
  }
  lines.push("", "[Peer]");
  if (g("serverPub")) lines.push(`PublicKey = ${g("serverPub")}`);
  if (g("presharedKey")) lines.push(`PresharedKey = ${g("presharedKey")}`);
  lines.push(`AllowedIPs = ${g("allowedIps") || "0.0.0.0/0, ::/0"}`);
  if (g("endpoint")) lines.push(`Endpoint = ${g("endpoint")}`);
  if (g("keepalive")) lines.push(`PersistentKeepalive = ${g("keepalive")}`);
  $("confOutput").value = lines.join("\n");
}

function downloadConf() {
  const blob = new Blob([$("confOutput").value], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "mo1t3za-conf.conf";
  a.click();
  URL.revokeObjectURL(a.href);
  showToast("کانفیگ دانلود شد ✓");
}

function showQr() {
  const conf = $("confOutput").value;
  if (!conf.trim()) return;
  try {
    const qr = qrcode(0, "M");
    qr.addData(conf);
    qr.make();
    $("qrContainer").innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    $("qrModal").classList.remove("hidden");
  } catch (e) {
    showToast("کانفیگ برای QR بزرگ است — از دانلود استفاده کن.");
  }
}

/* ---------- اسکنر IP ---------- */

async function fetchTrace() {
  for (const url of ["https://www.cloudflare.com/cdn-cgi/trace", "https://1.1.1.1/cdn-cgi/trace"]) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) continue;
      const text = await res.text();
      return Object.fromEntries(text.trim().split("\n").map((l) => l.split("=", 2)));
    } catch { /* سرویس بعدی */ }
  }
  return null;
}

async function fetchIpWho() {
  try {
    const res = await fetch("https://ipwho.is/", { cache: "no-store" });
    return await res.json();
  } catch { return null; }
}

async function scanIp() {
  const box = $("ipInfo");
  box.innerHTML = `<div class="model-loading">در حال دریافت…</div>`;
  const [trace, who] = await Promise.all([fetchTrace(), fetchIpWho()]);
  const items = [];
  items.push(["IP عمومی", who?.ip || trace?.ip || "—"]);
  items.push(["کشور", who?.country || (trace?.loc ? trace.loc : "—")]);
  items.push(["شهر", who?.city || "—"]);
  items.push(["ISP", who?.connection?.isp || who?.connection?.org || "—"]);
  items.push(["Warp فعال؟", trace?.warp ? (trace.warp === "on" ? "🟢 بله" : trace.warp === "plus" ? "🟢 Warp+" : "🔴 خیر") : "—"]);
  items.push(["دیتاسنتر کلودفلر", trace?.colo || "—"]);
  items.push(["پروتکل", trace?.http === "http/2" ? "HTTP/2" : trace?.http || "—"]);
  items.push(["TLS", trace?.tls || "—"]);
  box.innerHTML = items.map(([k, v]) => `<div class="ip-item"><span class="k">${k}</span><span class="v">${escapeHtml(String(v))}</span></div>`).join("");
}

/* ---------- اسکن اندپوینت ---------- */

const DEFAULT_ENDPOINTS = [
  "engage.cloudflareclient.com:2408",
  "162.159.192.1:2408", "162.159.192.1:500", "162.159.192.1:1701", "162.159.192.1:4500",
  "162.159.193.10:2408", "162.159.193.10:500", "162.159.193.10:894",
  "188.114.96.1:2408", "188.114.96.1:4500", "188.114.96.1:908",
  "188.114.97.1:2408", "188.114.97.1:500", "188.114.97.1:955",
];

async function testEndpoint(ep, timeoutMs = 3000) {
  const [host, port] = ep.split(":");
  if (!host || !port) return { ok: false, ms: 0 };
  const t0 = performance.now();
  const ctrl = new AbortController();
  state.scanControllers.push(ctrl);
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    await fetch(`https://${host}:${port}/`, { mode: "no-cors", signal: ctrl.signal, cache: "no-store" });
    clearTimeout(timer);
    return { ok: true, ms: Math.round(performance.now() - t0) };
  } catch {
    clearTimeout(timer);
    return { ok: false, ms: Math.round(performance.now() - t0) };
  } finally {
    state.scanControllers = state.scanControllers.filter((c) => c !== ctrl);
  }
}

async function scanAll() {
  if (state.scanning) return;
  const list = $("endpointList").value.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 40);
  if (!list.length) { showToast("لیست اندپوینت خالی است."); return; }
  state.scanning = true;
  $("scanBtn").disabled = true;
  $("stopScanBtn").classList.remove("hidden");
  const box = $("scanResults");
  box.classList.remove("hidden");
  box.innerHTML = "";

  const results = [];
  for (let i = 0; i < list.length; i++) {
    if (!state.scanning) break;
    const r = await testEndpoint(list[i]);
    results.push({ ep: list[i], ...r });
    const done = results.slice().sort((a, b) => (a.ok === b.ok ? a.ms - b.ms : a.ok ? -1 : 1));
    box.innerHTML = done.map(renderScanItem).join("") +
      `<div class="scan-progress">⏳ در حال اسکن… (${i + 1}/${list.length})</div>`;
  }
  box.innerHTML = results.map(renderScanItem).join("");
  state.scanning = false;
  $("scanBtn").disabled = false;
  $("stopScanBtn").classList.add("hidden");
  showToast("اسکن تمام شد ✓");
}

function renderScanItem(r) {
  const cls = r.ok ? (r.ms < 300 ? "fast" : "mid") : "dead";
  const icon = r.ok ? "🟢" : "🔴";
  const ms = r.ok ? `${r.ms} ms` : "بدون پاسخ";
  return `<div class="scan-item"><span>${icon}</span><span>${escapeHtml(r.ep)}</span><span class="ms ${cls}">${ms}</span><button type="button" data-use="${escapeHtml(r.ep)}">استفاده</button></div>`;
}

function generateEndpoints() {
  const count = Math.max(1, Math.min(30, Number($("genCount").value) || 10));
  const ports = $("portsInput").value.split(",").map((s) => parseInt(s.trim(), 10)).filter((p) => p > 0 && p < 65536);
  const activePorts = ports.length ? ports : WARP_PORTS;
  const existing = new Set($("endpointList").value.split("\n").map((s) => s.trim()).filter(Boolean));
  const made = [];
  while (made.length < count) {
    const range = WARP_RANGES[randInt(0, WARP_RANGES.length - 1)];
    const [base, mask] = range.split("/").map(Number);
    const octets = base.split(".").map(Number);
    const hostBits = 32 - mask;
    const offset = randInt(1, 2 ** hostBits - 2);
    const ip = [...octets.slice(0, mask / 8)];
    for (let i = mask / 8; i < 4; i++) ip.push((offset >> (8 * (3 - i))) & 255);
    const ep = `${ip.join(".")}:${activePorts[randInt(0, activePorts.length - 1)]}`;
    if (existing.has(ep)) continue;
    existing.add(ep);
    made.push(ep);
  }
  $("endpointList").value = [...$("endpointList").value.split("\n").map((s) => s.trim()).filter(Boolean), ...made].join("\n");
  showToast(`${count} اندپوینت اضافه شد ✓`);
}

/* ---------- تم و تب ---------- */

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("themeToggle").textContent = theme === "light" ? "🌙 حالت تیره" : "☀️ حالت روشن";
  localStorage.setItem("mo1t3za-conf-theme", theme);
}

function switchTab(name) {
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
  document.querySelectorAll(".tab-page").forEach((p) => p.classList.toggle("hidden", p.id !== `tab-${name}`));
  if (name === "scanner") scanIp();
}

/* ---------- init ---------- */

function init() {
  applyTheme(localStorage.getItem("mo1t3za-conf-theme") || "dark");

  const sel = $("presetSelect");
  for (const [id, p] of Object.entries(PRESETS)) {
    const opt = document.createElement("option");
    opt.value = id;
    opt.textContent = p.name;
    sel.appendChild(opt);
  }

  sel.addEventListener("change", () => applyPreset(sel.value, { regenKeys: false }));
  $("randomPresetBtn").addEventListener("click", () => {
    const ids = Object.keys(PRESETS);
    applyPreset(ids[randInt(0, ids.length - 1)], { regenKeys: true });
  });
  $("confType").addEventListener("change", () => {
    $("amneziaBlock").classList.toggle("hidden", $("confType").value !== "amnezia");
    buildConf();
  });

  for (const f of FIELDS) {
    $(f).addEventListener("input", () => {
      if (f === "privateKey") syncPublicKey();
      if (f === "Jmin") {
        if (Number($("Jmax").value) <= Number($("Jmin").value)) $("Jmax").value = String(Number($("Jmin").value) + 10);
      }
      buildConf();
    });
  }

  document.querySelectorAll("[data-rand]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.rand;
      if (f === "privateKey") $("privateKey").value = wgGeneratePrivateKey();
      else if (f === "presharedKey") $("presharedKey").value = wgGeneratePresharedKey();
      else if (f === "endpoint") $("endpoint").value = randomEndpoint();
      syncPublicKey();
      buildConf();
    });
  });
  document.querySelectorAll("[data-clear]").forEach((btn) => {
    btn.addEventListener("click", () => { $(btn.dataset.clear).value = ""; buildConf(); });
  });
  document.querySelectorAll("[data-azrand]").forEach((btn) => btn.addEventListener("click", () => { fillAmneziaRandom(); buildConf(); }));
  document.querySelectorAll("[data-hrand]").forEach((btn) => btn.addEventListener("click", () => { randomizeH(); buildConf(); }));

  $("downloadBtn").addEventListener("click", downloadConf);
  $("qrBtn").addEventListener("click", showQr);
  $("closeQrBtn").addEventListener("click", () => $("qrModal").classList.add("hidden"));
  $("qrModal").addEventListener("click", (e) => { if (e.target === $("qrModal")) $("qrModal").classList.add("hidden"); });

  $("copyConfBtn").addEventListener("click", () => {
    navigator.clipboard.writeText($("confOutput").value).then(() => showToast("کانفیگ کپی شد ✓"));
  });

  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => switchTab(t.dataset.tab)));

  $("endpointList").value = DEFAULT_ENDPOINTS.join("\n");
  $("refreshIpBtn").addEventListener("click", scanIp);
  $("scanBtn").addEventListener("click", scanAll);
  $("stopScanBtn").addEventListener("click", () => {
    state.scanning = false;
    state.scanControllers.forEach((c) => c.abort());
    state.scanControllers = [];
  });
  $("genBtn").addEventListener("click", generateEndpoints);
  $("scanResults").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-use]");
    if (!btn) return;
    $("endpoint").value = btn.dataset.use;
    buildConf();
    switchTab("builder");
    showToast(`اندپوینت ${btn.dataset.use} اعمال شد ✓`);
  });

  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("qrModal").classList.add("hidden"); });

  applyPreset("warp-default", { regenKeys: true });
}

document.addEventListener("DOMContentLoaded", init);
