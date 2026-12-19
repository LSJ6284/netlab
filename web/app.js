/* NetLab 控制台 · 前端逻辑 */
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

const PAGE_INFO = {
  health:  ["网络体检", "一次看清本机、网关、DNS 和外网状态"],
  monitor: ["实时监控", "每 2 秒探测网关与外网延迟，掉线自动记录"],
  devices: ["设备扫描", "读取本机 ARP 缓存，列出最近通信过的局域网设备"],
  ports:   ["端口探测", "TCP 连接测试，看目标主机开了哪些服务"],
  server:  ["本地服务", "一键把文件夹变成局域网可访问的 HTTP 服务"],
  notes:   ["折腾日志", "命令、踩坑、灵感，存本地 JSON，关掉软件也不会丢"],
};

async function api(path, options = {}) {
  try {
    const res = await fetch(path, options);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  } catch (e) {
    setStatus("请求失败：" + e.message, "bad");
    throw e;
  }
}
const post = (path, body) => api(path, {
  method: "POST", headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

function setStatus(text, kind = "") {
  $("#statusText").textContent = text;
  $("#statusPill").className = "status-pill " + kind;
}
function now() {
  return new Date().toLocaleTimeString("zh-CN", { hour12: false });
}
function log(el, msg) {
  el.textContent += `[${now()}] ${msg}\n`;
  el.parentElement.scrollTop = el.parentElement.scrollHeight;
}

/* ---------------- 彩虹转场 ---------------- */
const wipe = $("#pageWipe");
const wipeLogo = $("#wipeLogo");
let wipeBusy = false;

function switchPage(key, btn) {
  $$(".nav-item").forEach((b) => b.classList.toggle("active", b === btn));
  $$(".page").forEach((p) => p.classList.toggle("active", p.id === "page-" + key));
  $("#pageTitle").textContent = PAGE_INFO[key][0];
  $("#pageDesc").textContent = PAGE_INFO[key][1];
  if (key === "monitor") requestAnimationFrame(drawChart);
}

function playWipe(swap) {
  if (wipeBusy) return;
  wipeBusy = true;
  wipe.classList.remove("leaving");
  wipe.classList.add("playing");
  wipeLogo.classList.remove("hide");
  wipeLogo.classList.add("show");
  // F1 甩镜：480ms 蓄力爆发扫满 → 满屏零停留立即换页 → 380ms 加速甩出
  setTimeout(() => {
    swap();
    wipe.classList.remove("playing");
    wipe.classList.add("leaving");
    wipeLogo.classList.remove("show");
    wipeLogo.classList.add("hide");
    setTimeout(() => {
      wipe.classList.remove("leaving");
      wipeLogo.classList.remove("hide");
      wipeBusy = false;
    }, 380);
  }, 480);
}

/* ---------------- 导航 ---------------- */
$$(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.page;
    if (btn.classList.contains("active")) return;
    playWipe(() => switchPage(key, btn));
  });
});

/* ---------------- 主题 ---------------- */
const savedTheme = localStorage.getItem("netlab-theme");
if (savedTheme === "dark") document.body.classList.add("dark");
$("#themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("netlab-theme", document.body.classList.contains("dark") ? "dark" : "light");
  requestAnimationFrame(drawChart);
});
$("#quitBtn").addEventListener("click", async () => {
  if (!confirm("确定退出 NetLab？本地服务会被关闭。")) return;
  try { await api("/api/shutdown", { method: "POST" }); } catch (e) {}
  setStatus("已退出，可以关闭窗口", "bad");
});

/* ---------------- 初始化信息 ---------------- */
async function initInfo() {
  const info = await api("/api/info");
  $("#side-ip").textContent = info.ip;
  $("#side-gw").textContent = info.gw || "未识别";
  $("#side-host").textContent = info.host;
  const set = (key, val) => {
    const card = $(`.metric[data-key="${key}"]`);
    card.querySelector(".m-value").textContent = val || "未识别";
  };
  set("ip", info.ip); set("mask", info.mask);
  set("gw", info.gw); set("dns", info.dns);
  $("#portHost").value = info.gw || "192.168.1.1";
  setStatus("就绪", "");
}

/* ---------------- 网络体检 ---------------- */
$("#healthLog").textContent = "等待体检…";

document.querySelector(".hero .btn").addEventListener("click", async () => {
  const btn = document.querySelector(".hero .btn");
  btn.disabled = true;
  $("#healthLog").textContent = "";
  log($("#healthLog"), "开始体检…");
  setStatus("体检中…", "busy");
  try {
    const r = await api("/api/health");
    const put = (key, value, ok, badge) => {
      const card = $(`.metric[data-key="${key}"]`);
      card.querySelector(".m-value").textContent = value;
      card.querySelector(".m-badge").textContent = badge;
      card.classList.toggle("ok", ok === true);
      card.classList.toggle("bad", ok === false);
    };
    put("gateway", r.gateway.ok ? r.gateway.ms + " ms" : "不可达", r.gateway.ok,
        r.gateway.ok ? "● 正常" : "● 异常");
    put("resolve", r.resolve.ok ? r.resolve.value : "解析失败", r.resolve.ok,
        r.resolve.ok ? "● 正常" : "● 异常");
    put("internet", r.internet.ok ? r.internet.ms + " ms" : "不可达", r.internet.ok,
        r.internet.ok ? "● 正常" : "● 异常");
    const all = r.gateway.ok && r.resolve.ok && r.internet.ok;
    log($("#healthLog"), `网关：${r.gateway.ok ? r.gateway.ms + " ms" : "不可达"}`);
    log($("#healthLog"), `DNS 解析 www.baidu.com：${r.resolve.ok ? r.resolve.value : "失败"}`);
    log($("#healthLog"), `外网 223.5.5.5：${r.internet.ok ? r.internet.ms + " ms" : "不可达"}`);
    log($("#healthLog"), all ? "体检完成：全部正常 ✓" : "体检完成：存在异常，请看上方标记");
    setStatus(all ? "体检完成 · 全部正常" : "体检发现异常", all ? "" : "bad");
  } catch (e) {
    log($("#healthLog"), "体检失败：" + e.message);
  } finally {
    btn.disabled = false;
  }
});

/* ---------------- 实时监控 ---------------- */
let monTimer = null, gwSeries = [], extSeries = [], pingCount = 0, lossCount = 0;

$("#monitorBtn").addEventListener("click", () => {
  if (monTimer) {
    clearInterval(monTimer);
    monTimer = null;
    $("#monitorBtn").textContent = "▶ 开始监控";
    $("#monitorBtn").classList.add("primary");
    log($("#monitorLog"), "监控已停止");
    setStatus("监控已停止", "");
    return;
  }
  gwSeries = []; extSeries = []; pingCount = 0; lossCount = 0;
  $("#monitorLog").textContent = "";
  log($("#monitorLog"), "监控启动：网关 + 外网 223.5.5.5");
  $("#monitorBtn").textContent = "■ 停止监控";
  $("#monitorBtn").classList.remove("primary");
  setStatus("监控中…", "busy");
  tickMonitor();
  monTimer = setInterval(tickMonitor, 2000);
});

async function tickMonitor() {
  try {
    const r = await api("/api/tick");
    gwSeries.push(r.gateway.ok ? r.gateway.ms : null);
    extSeries.push(r.internet.ok ? r.internet.ms : null);
    if (gwSeries.length > 60) gwSeries.shift();
    if (extSeries.length > 60) extSeries.shift();
    pingCount++;
    if (!r.gateway.ok) { lossCount++; log($("#monitorLog"), `网关 ${r.gw_host} 无响应`); }
    if (!r.internet.ok) { lossCount++; log($("#monitorLog"), "外网 223.5.5.5 无响应"); }
    const last = (arr) => { for (let i = arr.length - 1; i >= 0; i--) if (arr[i] !== null) return arr[i]; return "--"; };
    $("#monitorStats").textContent =
      `网关 ${last(gwSeries)} ms  |  外网 ${last(extSeries)} ms  |  丢包 ${lossCount}/${pingCount}`;
    setStatus(r.gateway.ok && r.internet.ok ? "监控中 · 正常" : "监控中 · 异常",
              r.gateway.ok && r.internet.ok ? "" : "bad");
    drawChart();
  } catch (e) {
    log($("#monitorLog"), "探测失败：" + e.message);
  }
}

function drawChart() {
  const cv = $("#chart");
  if (!cv || !cv.offsetParent) return;
  const dpr = window.devicePixelRatio || 1;
  const w = cv.clientWidth, h = cv.clientHeight;
  cv.width = w * dpr; cv.height = h * dpr;
  const ctx = cv.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  const pad = { l: 38, r: 12, t: 12, b: 24 };
  const cw = w - pad.l - pad.r, ch = h - pad.t - pad.b;
  const css = getComputedStyle(document.body);
  const grid = css.getPropertyValue("--line").trim();
  const muted = css.getPropertyValue("--muted").trim();
  const cyan = css.getPropertyValue("--chart-gw").trim();
  const green = css.getPropertyValue("--chart-ext").trim();

  const vals = [...gwSeries, ...extSeries].filter((v) => v !== null);
  const maxY = Math.max(50, Math.ceil(Math.max(...vals, 0) / 20) * 20 + 20);
  ctx.font = "10px Consolas, monospace";
  ctx.strokeStyle = grid; ctx.fillStyle = muted;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + ch - (ch * i / 4);
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
    ctx.fillText(String(Math.round(maxY * i / 4)), 6, y + 3);
  }
  ctx.fillStyle = muted;
  ctx.fillText("60 次采样前", pad.l, h - 6);
  ctx.textAlign = "right"; ctx.fillText("现在", w - pad.r, h - 6); ctx.textAlign = "left";

  const drawLine = (arr, color) => {
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineJoin = "round";
    ctx.beginPath();
    let started = false;
    arr.forEach((v, i) => {
      if (v === null) { started = false; return; }
      const x = pad.l + cw * (arr.length === 1 ? 1 : i / (arr.length - 1));
      const y = pad.t + ch - Math.min(v, maxY) / maxY * ch;
      if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
    });
    ctx.stroke();
    const lastIdx = arr.reduce((acc, v, i) => v !== null ? i : acc, -1);
    if (lastIdx >= 0) {
      const x = pad.l + cw * (arr.length === 1 ? 1 : lastIdx / (arr.length - 1));
      const y = pad.t + ch - Math.min(arr[lastIdx], maxY) / maxY * ch;
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  };
  drawLine(gwSeries, cyan);
  drawLine(extSeries, green);
}
window.addEventListener("resize", () => requestAnimationFrame(drawChart));

/* ---------------- 设备扫描 ---------------- */
$("#deviceBtn").addEventListener("click", async () => {
  const btn = $("#deviceBtn"); btn.disabled = true;
  setStatus("扫描中…", "busy");
  try {
    const r = await api("/api/arp");
    const body = $("#deviceBody");
    body.innerHTML = "";
    r.devices.forEach((d) => {
      const tr = document.createElement("tr");
      const tag = d.ip === r.self ? "tag-self" : (d.ip === r.gw ? "tag-gw" : "");
      const mark = d.ip === r.self ? "本机" : (d.ip === r.gw ? "网关" : "设备");
      tr.innerHTML = `<td>${esc(d.ip)}</td><td>${esc(d.mac)}</td><td>${esc(d.vendor)}</td><td>${esc(d.type)}</td><td class="${tag}">${mark}</td>`;
      body.appendChild(tr);
    });
    if (!r.devices.length) body.innerHTML = `<tr><td colspan="5" class="empty">ARP 表里暂时没有设备</td></tr>`;
    $("#deviceCount").textContent = `共 ${r.devices.length} 台设备`;
    setStatus("扫描完成", "");
  } catch (e) {} finally { btn.disabled = false; }
});

/* ---------------- 端口探测 ---------------- */
$("#portBtn").addEventListener("click", async () => {
  const host = $("#portHost").value.trim();
  const ports = $("#portList").value.split(",").map((x) => parseInt(x.trim())).filter((x) => !isNaN(x) && x > 0 && x < 65536);
  if (!host || !ports.length) { alert("请填写目标主机和至少一个有效端口"); return; }
  const btn = $("#portBtn"); btn.disabled = true;
  $("#portProgress").style.width = "0%";
  $("#portBody").innerHTML = "";
  setStatus("探测中…", "busy");
  try {
    const r = await api(`/api/ports?host=${encodeURIComponent(host)}&ports=${ports.join(",")}`);
    r.results.forEach((p, i) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${p.port}</td><td class="${p.open ? "open" : "closed"}">${p.open ? "开放" : "关闭"}</td><td>${esc(p.service)}</td>`;
      $("#portBody").appendChild(tr);
      $("#portProgress").style.width = ((i + 1) / r.results.length * 100) + "%";
    });
    const open = r.results.filter((p) => p.open).length;
    setStatus(`探测完成 · ${open} 个端口开放`, open ? "warn" : "");
  } catch (e) {} finally { btn.disabled = false; }
});

/* ---------------- 本地服务 ---------------- */
$("#srvDir").value = "";
$("#srvBtn").addEventListener("click", async () => {
  const btn = $("#srvBtn");
  if (btn.dataset.running === "1") {
    await post("/api/file-server/stop", {});
    btn.dataset.running = "0";
    btn.textContent = "▶ 启动服务"; btn.classList.add("primary");
    $("#srvUrl").textContent = "服务未启动"; $("#srvUrl").classList.remove("running");
    log($("#srvLog"), "服务已停止");
    setStatus("本地服务已停止", "");
    return;
  }
  const path = $("#srvDir").value.trim();
  const port = parseInt($("#srvPort").value.trim());
  if (!path || isNaN(port)) { alert("请填写目录和有效端口"); return; }
  btn.disabled = true;
  try {
    const r = await post("/api/file-server/start", { path, port });
    btn.dataset.running = "1";
    btn.textContent = "■ 停止服务"; btn.classList.remove("primary");
    $("#srvUrl").textContent = `http://127.0.0.1:${r.port}     ${r.lan}`;
    $("#srvUrl").classList.add("running");
    log($("#srvLog"), `服务启动，目录：${path}`);
    setStatus("本地服务运行中", "");
  } catch (e) {
    log($("#srvLog"), "启动失败：" + e.message);
  } finally { btn.disabled = false; }
});
$("#copyBtn").addEventListener("click", async () => {
  const port = $("#srvPort").value.trim();
  const r = await api("/api/info");
  const url = `http://${r.ip}:${port}`;
  await navigator.clipboard.writeText(url).catch(() => {});
  setStatus("局域网地址已复制", "");
});
$("#openBtn").addEventListener("click", () => {
  window.open(`http://127.0.0.1:${$("#srvPort").value.trim()}`, "_blank");
});

/* ---------------- 折腾日志 ---------------- */
let notes = [], currentId = null;
async function loadNotes() {
  notes = (await api("/api/notes")).notes;
  renderNotes();
}
function renderNotes() {
  const list = $("#noteList");
  list.innerHTML = "";
  notes.forEach((n) => {
    const d = document.createElement("div");
    d.className = "note-item" + (n.id === currentId ? " active" : "");
    d.textContent = n.title;
    d.title = n.title;
    d.addEventListener("click", () => {
      currentId = n.id;
      $("#noteTitle").value = n.title;
      $("#noteBody").value = n.body;
      renderNotes();
    });
    list.appendChild(d);
  });
}
$("#newNoteBtn").addEventListener("click", () => {
  currentId = null;
  $("#noteTitle").value = ""; $("#noteBody").value = "";
  $("#noteTitle").focus();
  renderNotes();
});
$("#saveNoteBtn").addEventListener("click", async () => {
  if (currentId === "__quick__") { alert("内置速查表只读，点「新建记录」写自己的"); return; }
  const body = { id: currentId || undefined, title: $("#noteTitle").value.trim() || "未命名", body: $("#noteBody").value };
  const r = await post("/api/notes", body);
  currentId = r.id;
  await loadNotes();
  setStatus("记录已保存", "");
});
$("#delNoteBtn").addEventListener("click", async () => {
  if (!currentId) { alert("先选中一条记录"); return; }
  if (currentId === "__quick__") { alert("内置速查表不能删"); return; }
  if (!confirm("确定删除这条记录？")) return;
  await api("/api/notes?id=" + encodeURIComponent(currentId), { method: "DELETE" });
  currentId = null;
  $("#noteTitle").value = ""; $("#noteBody").value = "";
  await loadNotes();
  setStatus("记录已删除", "");
});

/* ---------------- 工具 ---------------- */
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------------- 启动 ---------------- */
initInfo().then(loadNotes).catch(() => {});
