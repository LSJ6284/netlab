/* NetLab 控制台 · 前端逻辑（真实数据 + 交互系统） */
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

/* ===== 多语言：中文 / 复古中文 / 猫 / 文言文 / English ===== */
const LANGS = [["zh","中文"],["retro","复古中文"],["cat","猫"],["wen","文言文"],["en","English"]];
let lang = localStorage.getItem("netlab-lang") || "zh";
let lastInfo = null, lastHealth = null;
if(!LANGS.some(o=>o[0]===lang)) lang="zh";

// 干净中文 → 复古中文（2013 翻译引擎腔）
const RETRO = {
  "网络体检":"网络健康检查", "实时监控":"实时的监控", "设备扫描":"设备进行扫描",
  "端口探测":"端口的探测", "本地服务":"本地的服务", "折腾日志":"折腾的记录",
  "功能模块":"功能的模块", "本机网络":"本地的网络", "语言切换":"語言切換", "只读诊断模式":"被声明的只读诊断模式",
  "不修改本机网络配置":"不修改本地的网络配置", "家庭网络驾驶舱":"家庭网络的驾驶舱",
  "一次看清本机、网关、DNS 和外网状态":"一次看清本地、网关、DNS 和之外的事物的状态",
  "给你的网络做一次全身体检":"为您的网络进行一次全身的健康检查",
  "检测本机配置、网关连通、DNS 解析与外网可达性。全程只读，放心跑。":"检测本地配置、网关连通、DNS 解析与之外的事物的可达性。全程只读，请放心地进行运行。",
  "开始体检":"进行开始体检", "本机 IPv4":"本地的 IPv4", "子网掩码":"子意的掩码",
  "默认网关":"默认的去向", "DNS 服务器":"DNS 的服务者", "网关连通性":"去向的连通性",
  "DNS 解析":"DNS 的解析", "外网连通性":"之外的事物的连通性", "静态信息":"静态的信息",
  "等待检测":"正在等待检测", "体检日志":"体检的记录", "等待体检…":"正在等待体检…",
  "开始监控":"进行开始监控", "停止监控":"停止进行监控", "延迟曲线":"延迟的曲线",
  "掉线 / 事件记录":"掉线 / 事件的记录", "尚未开始监控。":"尚未开始进行监控。",
  "刷新设备列表":"进行刷新设备的列表", "IP 地址":"IP 的地址", "MAC 地址":"MAC 的地址",
  "厂商推测":"制造商的推测", "ARP 类型":"ARP 的类型", "标记":"标记",
  "点上方按钮开始扫描":"点击上面的按钮以开始进行扫描",
  "目标主机":"目标主机", "端口":"门牌", "开始探测":"进行开始探测",
  "填好主机和端口，点开始探测":"填写主机与门牌之后，点击进行探测",
  "状态":"状态", "常见服务":"常见的服务", "开放":"开着", "关闭":"关着",
  "共享目录":"共享的目录", "启动服务":"进行启动服务", "停止服务":"停止进行服务",
  "访问地址":"可被访问的地址", "服务未启动":"服务是尚未启动的", "复制链接":"把这串链接进行复制",
  "浏览器打开":"在浏览器中进行打开", "服务状态":"服务的状态", "就绪":"已经就绪",
  "我的记录":"我的记录", "新建记录":"进行新建记录", "删除当前":"把当前的进行删除",
  "标题":"题目", "内容":"正文的内容", "保存到本地":"保存到本地的场所",
  "确定退出 NetLab？本地服务会被关闭。":"确定要进行退出 NetLab 吗？本地的服务将会被关闭。",
  "确定删除这条记录？":"确定要删除这条记录吗？",
  "体检中…":"正在进行体检…", "扫描中…":"正在进行扫描…", "探测中…":"正在进行探测…",
  "监控中…":"正在进行监控…", "请求失败":"请求发生了失败",
  "全部正常":"全部正常", "存在异常":"存在异常", "体检完成":"体检已经完成",
  "语言 / Language":"语言 / Language", "切换全站文字的表现方式":"切换全站文字的表现方式",
  "语言已切换":"语言已经被切换", "过场动画":"过场的动画",
  "切换页面时的彩虹转场":"切换页面时出现的彩虹色的转场",
  "过场动画已开启":"过场动画已经被开启", "过场动画已关闭":"过场动画已经被关闭",
  "体检预期（可选）":"体检的预期（可选的）",
  "预期对照":"预期的对照", "网关延迟":"网关的延迟", "外网延迟":"外网的延迟",
  "预期":"预期", "实际":"实际", "结果":"结果", "你的猜测":"您的猜测",
  "先写下你猜的结果，检测完成后对照实际——看看网络有没有让你失望。":"请先写下您猜测的结果，在检测完成之后与实际的进行对照——看看网络有没有让您感到失望。",
  "等待体检":"正在等待体检", "点「开始体检」，一句话看懂网络状态":"点击「进行开始体检」，用一句话看懂网络的状态",
  "正在体检…":"正在进行体检…", "依次探测网关、DNS 与外网，全程只读":"依次地对网关、DNS 与之外的事物进行探测，全程是只读的",
  "一路畅通":"一路皆是畅通", "网关、DNS、外网都在线，今天网络很给面子":"网关、DNS、之外的事物都处于在线的状态，今天的网络甚是给面子",
  "能通，但有点喘":"虽是能通，然而略有些喘", "外网延迟 {0} ms，还能用，就是不太利索":"之外的事物的延迟为 {0} ms，尚且可以使用，只是不太利索",
  "卡在门口":"卡在了门口之处", "网关没回应，先看光猫和路由器":"网关并未作出回应，请先查看光猫与路由器",
  "地址本失灵":"地址的本子发生了失灵", "网关通着，但域名解析失败":"网关是通着的，然而域名的解析发生了失败",
  "出了门就断":"刚一出门便断开了", "网关能到，外网不通":"网关可以到达，之外的事物却并不相通",
  "不止一处掉链子":"不止一处发生了掉链子", "看下面标红的项，先解决网关再看其他":"请查看下方被标红的项，先解决网关再顾及其他",
};

// 干净中文 → {wen, en}
const DICT = {
  "网络体检":{"wen":"網絡體檢","en":"Network Checkup"}, "实时监控":{"wen":"實時監控","en":"Live Monitor"},
  "设备扫描":{"wen":"設備掃描","en":"Device Scan"}, "端口探测":{"wen":"端口探測","en":"Port Probe"},
  "本地服务":{"wen":"本地服務","en":"Local Server"}, "折腾日志":{"wen":"折騰日誌","en":"Tinkering Log"},
  "功能模块":{"wen":"功能模組","en":"Modules"}, "本机网络":{"wen":"本機網絡","en":"Local Network"},
  "只读诊断模式":{"wen":"唯讀診斷模式","en":"Read-only diagnostics"},
  "语言切换":{"wen":"語言切換","en":"Language"},
  "不修改本机网络配置":{"wen":"不修改本機網絡配置","en":"Modifies no local settings"},
  "家庭网络驾驶舱":{"wen":"家庭網絡駕駛艙","en":"Home Network Cockpit"},
  "一次看清本机、网关、DNS 和外网状态":{"wen":"一次看清本機、網關、DNS 與外網狀態","en":"See your host, gateway, DNS and internet at a glance"},
  "给你的网络做一次全身体检":{"wen":"為你的網絡做一次全身體檢","en":"Give your network a full checkup"},
  "检测本机配置、网关连通、DNS 解析与外网可达性。全程只读，放心跑。":{"wen":"檢測本機配置、網關連通、DNS 解析與外網可達性。全程唯讀，放心跑。","en":"Check host config, gateway, DNS and internet reachability. Read-only throughout."},
  "开始体检":{"wen":"開始體檢","en":"Start Checkup"}, "本机 IPv4":{"wen":"本機 IPv4","en":"Local IPv4"},
  "子网掩码":{"wen":"子網掩碼","en":"Subnet Mask"}, "默认网关":{"wen":"默認網關","en":"Default Gateway"},
  "DNS 服务器":{"wen":"DNS 伺服器","en":"DNS Server"}, "网关连通性":{"wen":"網關連通性","en":"Gateway Reachability"},
  "DNS 解析":{"wen":"DNS 解析","en":"DNS Resolution"}, "外网连通性":{"wen":"外網連通性","en":"Internet Reachability"},
  "静态信息":{"wen":"靜態資訊","en":"Static"}, "等待检测":{"wen":"等待檢測","en":"Pending"},
  "体检日志":{"wen":"體檢日誌","en":"Checkup Log"}, "等待体检…":{"wen":"等待體檢…","en":"Awaiting checkup…"},
  "开始监控":{"wen":"開始監控","en":"Start Monitor"}, "停止监控":{"wen":"停止監控","en":"Stop Monitor"},
  "延迟曲线":{"wen":"延遲曲線","en":"Latency Chart"}, "掉线 / 事件记录":{"wen":"掉線 / 事件記錄","en":"Dropouts / Events"},
  "尚未开始监控。":{"wen":"尚未開始監控。","en":"Monitor not started."},
  "刷新设备列表":{"wen":"刷新設備列表","en":"Refresh Devices"}, "IP 地址":{"wen":"IP 地址","en":"IP Address"},
  "MAC 地址":{"wen":"MAC 地址","en":"MAC Address"}, "厂商推测":{"wen":"廠商推測","en":"Vendor (inferred)"},
  "ARP 类型":{"wen":"ARP 類型","en":"ARP Type"}, "标记":{"wen":"標記","en":"Mark"},
  "点上方按钮开始扫描":{"wen":"點上方按鈕開始掃描","en":"Click the button above to scan"},
  "目标主机":{"wen":"目標主機","en":"Target Host"}, "端口":{"wen":"端口","en":"Ports"},
  "开始探测":{"wen":"開始探測","en":"Start Probe"}, "填好主机和端口，点开始探测":{"wen":"填好主機和端口，點開始探測","en":"Enter host and ports, then start"},
  "状态":{"wen":"狀態","en":"Status"}, "常见服务":{"wen":"常見服務","en":"Common Service"},
  "开放":{"wen":"開放","en":"Open"}, "关闭":{"wen":"關閉","en":"Closed"},
  "共享目录":{"wen":"共享目錄","en":"Shared Folder"}, "启动服务":{"wen":"啟動服務","en":"Start Service"},
  "停止服务":{"wen":"停止服務","en":"Stop Service"}, "访问地址":{"wen":"訪問地址","en":"Access URL"},
  "服务未启动":{"wen":"服務未啟動","en":"Service not started"}, "复制链接":{"wen":"複製連結","en":"Copy Link"},
  "浏览器打开":{"wen":"瀏覽器開啟","en":"Open in Browser"}, "服务状态":{"wen":"服務狀態","en":"Service Status"},
  "就绪":{"wen":"就緒","en":"Ready"}, "我的记录":{"wen":"我的記錄","en":"My Notes"},
  "新建记录":{"wen":"新建記錄","en":"New Note"}, "删除当前":{"wen":"刪除當前","en":"Delete Current"},
  "标题":{"wen":"標題","en":"Title"}, "内容":{"wen":"內容","en":"Content"},
  "保存到本地":{"wen":"保存到本地","en":"Save Locally"},
  "确定退出 NetLab？本地服务会被关闭。":{"wen":"確定退出 NetLab？本地服務會被關閉。","en":"Quit NetLab? The local service will stop."},
  "确定删除这条记录？":{"wen":"確定刪除此記錄？","en":"Delete this note?"},
  "体检中…":{"wen":"體檢中…","en":"Checking…"}, "扫描中…":{"wen":"掃描中…","en":"Scanning…"},
  "探测中…":{"wen":"探測中…","en":"Probing…"}, "监控中…":{"wen":"監控中…","en":"Monitoring…"},
  "请求失败":{"wen":"請求失敗","en":"Request failed"}, "全部正常":{"wen":"全部正常","en":"All normal"},
  "存在异常":{"wen":"存在異常","en":"Issues found"}, "体检完成":{"wen":"體檢完成","en":"Checkup done"},
  "语言 / Language":{"wen":"語言 / Language","en":"Language / 语言"},
  "切换全站文字的表现方式":{"wen":"切換全站文字的表現方式","en":"Switch how all text appears"},
  "语言已切换":{"wen":"語言已切換","en":"Language switched"},
  "过场动画":{"wen":"過場動畫","en":"Page transition"},
  "切换页面时的彩虹转场":{"wen":"切換頁面時的彩虹轉場","en":"Rainbow wipe when switching pages"},
  "过场动画已开启":{"wen":"過場動畫已開啟","en":"Transition on"},
  "过场动画已关闭":{"wen":"過場動畫已關閉","en":"Transition off"},
  "体检预期（可选）":{"wen":"體檢預期（可選）","en":"Expectations (optional)"},
  "预期对照":{"wen":"預期對照","en":"Expectation vs Reality"},
  "网关延迟":{"wen":"網關延遲","en":"Gateway latency"}, "外网延迟":{"wen":"外網延遲","en":"Internet latency"},
  "预期":{"wen":"預期","en":"Expected"}, "实际":{"wen":"實際","en":"Actual"},
  "结果":{"wen":"結果","en":"Result"}, "你的猜测":{"wen":"你的猜測","en":"Your guess"},
  "先写下你猜的结果，检测完成后对照实际——看看网络有没有让你失望。":{"wen":"先寫下你猜的結果，檢測完成後對照實際——看看網絡有沒有讓你失望。","en":"Write down your guess, then compare with reality — see if your network let you down."},
  "正常":{"wen":"正常","en":"Normal"}, "异常":{"wen":"異常","en":"Abnormal"},
  "不可达":{"wen":"不可達","en":"Unreachable"}, "解析失败":{"wen":"解析失敗","en":"Resolve failed"},
  "通":{"wen":"通","en":"Up"}, "断":{"wen":"斷","en":"Down"},
  "无线电静默":{"wen":"無線電靜默","en":"Radio silence"},
  "复制报告":{"wen":"複製報告","en":"Copy report"},
  "端口预设":{"wen":"端口預設","en":"Port presets"},
  "标准服务":{"wen":"標準服務","en":"Common"},
  "数据库":{"wen":"資料庫","en":"Database"},
  "远程":{"wen":"遠程","en":"Remote"},
};

function catify(s){ return String(s).replace(/[\u4e00-\u9fff]/g,"喵"); }
function TX(s){
  if(s===null||s===undefined||s==="") return s;
  const str=String(s);
  if(lang==="zh") return str;
  if(lang==="cat") return catify(str);
  if(lang==="retro") return RETRO[str]||str;
  const row=DICT[str];
  return (row&&row[lang])||str;
}
function setText(el,t){ if(!el) return; el._dyn=null; el.textContent=TX(t); el._src=t; if(el.firstChild) el.firstChild._src=t; }
// 带参数的模板翻译：{0} {1} … 占位，切语言时按当前语言重新组装
function TF(key,...a){ return TX(key).replace(/\{(\d+)\}/g,(m,i)=> a[+i]!==undefined ? String(a[+i]) : m); }
function setDyn(el,fn){ if(!el) return; el._dyn=fn; el.textContent=fn(); }
function cacheSrc(n){ if(n._src===undefined) n._src=n.nodeValue; return n._src; }
function walkText(fn,root){
  const w=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT,{
    acceptNode(n){
      if(!n.nodeValue||!n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      const p=n.parentElement;
      if(p&&p.closest("script,style")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  let n; while(n=w.nextNode()) fn(n);
}
function localize(root){
  walkText(n=>{ const src=cacheSrc(n); const out=TX(src); if(n.nodeValue!==out) n.nodeValue=out; },root);
}
function applyLang(){
  const LM={zh:"zh-CN",retro:"zh-CN",cat:"zh-CN",wen:"zh-Hant",en:"en"};
  document.documentElement.lang=LM[lang]||"zh-CN";
  const ls=$("#langSelect"); if(ls) ls.setAttribute("aria-label",TX("语言切换"));
  walkText(n=>{
    const p=n.parentElement;
    if(p&&p.dataset.raw!==undefined){
      const a=p.dataset.args?JSON.parse(p.dataset.args):[];
      n.nodeValue=`[${p.dataset.ts}] ${TF(p.dataset.raw,...a)}\n`; return;
    }
    if(p&&p.closest("[data-live]")) return;
    if(p&&p._dyn){ const out=p._dyn(); if(n.nodeValue!==out) n.nodeValue=out; return; }
    const src=cacheSrc(n); const out=TX(src);
    if(n.nodeValue!==out) n.nodeValue=out;
  });
  $$("[placeholder]").forEach(el=>{ if(el._phSrc===undefined) el._phSrc=el.placeholder; el.placeholder=TX(el._phSrc); });
  $$(".verdict-line").forEach(d=>{ if(d._tpl) d.textContent=TF(d._tpl,...(d._args||[])); });
  const key=($(".page.active")?.id||"page-health").replace("page-","");
  if(PAGE_INFO[key]){ setText($("#pageTitle"),PAGE_INFO[key][0]); setText($("#pageDesc"),PAGE_INFO[key][1]); }
  if($("#chart")&&$("#chart").offsetParent) requestAnimationFrame(drawChart);
}
const langSelect=$("#langSelect"); langSelect.value=lang;
langSelect.addEventListener("change",e=>{
  lang=e.target.value; localStorage.setItem("netlab-lang",lang);
  applyLang(); toast(TX("语言已切换"));
});
let toastTimer=null;
function toast(msg){ const el=$("#toast"); el.textContent=TX(msg); el._src=msg; if(el.firstChild) el.firstChild._src=msg; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2800); }

const PAGE_INFO = {
  health:  ["网络体检", "一次看清本机、网关、DNS 和外网状态"],
  monitor: ["实时监控", "每 2 秒探测网关与外网延迟，掉线自动记录"],
  devices: ["设备扫描", "读取本机 ARP 缓存，列出最近通信过的局域网设备"],
  ports:   ["端口探测", "TCP 连接测试，看目标主机开了哪些服务"],
  server:  ["本地服务", "一键把文件夹变成局域网可访问的 HTTP 服务"],
  notes:   ["折腾日志", "命令、踩坑、灵感，存本地 JSON，关掉软件也不会丢"],
};
DICT["每 2 秒探测网关与外网延迟，掉线自动记录"]={wen:"每 2 秒探測網關與外網延遲，掉線自動記錄",en:"Probe gateway and internet every 2s, log dropouts"};
DICT["读取本机 ARP 缓存，列出最近通信过的局域网设备"]={wen:"讀取本機 ARP 快取，列出最近通信過的局域網設備",en:"Read ARP cache, list recently seen LAN devices"};
DICT["TCP 连接测试，看目标主机开了哪些服务"]={wen:"TCP 連接測試，看目標主機開了哪些服務",en:"TCP connect test to see open services"};
DICT["一键把文件夹变成局域网可访问的 HTTP 服务"]={wen:"一鍵把資料夾變成局域網可訪問的 HTTP 服務",en:"Turn a folder into a LAN HTTP service"};
DICT["命令、踩坑、灵感，存本地 JSON，关掉软件也不会丢"]={wen:"命令、踩坑、靈感，存本地 JSON，關掉軟件也不會丟",en:"Commands, pitfalls, ideas — saved locally, never lost"};

function setStatus(text, kind = "") { setText($("#statusText"),text); $("#statusPill").className = "status-pill " + kind; }
function now() { return new Date().toLocaleTimeString("zh-CN", { hour12: false }); }
function log(el, msg, ...args) {
  const line=document.createElement("span"); line.className="log-line";
  line.dataset.ts=now(); line.dataset.raw=msg;
  if(args.length) line.dataset.args=JSON.stringify(args);
  line.textContent=`[${line.dataset.ts}] ${TF(msg,...args)}\n`;
  el.appendChild(line); el.parentElement.scrollTop=el.parentElement.scrollHeight;
}

/* ===== 转场 / 翻页 / 图标动画 ===== */
const wipe=$("#pageWipe"), wipeLogo=$("#wipeLogo"); let wipeBusy=false;
// 过场动画开关：默认开；系统开了"减少动态效果"且用户没手动选过时默认关
const savedWipe=localStorage.getItem("netlab-wipe");
let wipeOn = savedWipe ? savedWipe==="on" : !matchMedia("(prefers-reduced-motion: reduce)").matches;
const wipeSwitch=$("#wipeSwitch");
if(wipeSwitch) wipeSwitch.setAttribute("aria-checked", wipeOn?"true":"false");
function revealActivePage(force=false){
  const page=$(".page.active"); if(!page) return;
  if(page.classList.contains("reveal") && !force) return;
  stagger($$(".page.active > *"));
  const grid=$(".page.active .metric-grid"); if(grid){ grid.classList.remove("enter"); stagger($$(".metric-grid .metric")); void grid.offsetWidth; grid.classList.add("enter"); }
  page.classList.add("reveal");
  if(page.id==="page-monitor") requestAnimationFrame(drawChart);
}
function stagger(nodes,start=0){ nodes.forEach((n,i)=>n.style.setProperty("--step",start+i)); }
function playWipe(swap, after){
  if(!wipeOn){ swap(); revealActivePage(); if(after) after(); return; }
  if(wipeBusy) return; wipeBusy=true;
  wipe.classList.remove("leaving"); wipe.classList.add("playing");
  wipeLogo.classList.remove("hide"); wipeLogo.classList.add("show");
  setTimeout(()=>{ swap(); wipe.classList.remove("playing"); wipe.classList.add("leaving");
    wipeLogo.classList.remove("show"); wipeLogo.classList.add("hide");
    setTimeout(()=>{ wipe.classList.remove("leaving"); wipeLogo.classList.remove("hide"); wipeBusy=false; revealActivePage(); if(after) after(); },380); },480);
}
// 开场不播扫入：0ms 即满屏彩虹，只让左下角 logo 登台，然后整体退场露出界面
function playIntroWipe(after){
  if(!wipeOn){ document.body.classList.remove("intro"); revealActivePage(); if(after) after(); return; }
  if(wipeBusy) return; wipeBusy=true;
  wipe.classList.add("opening");
  wipeLogo.classList.remove("hide"); wipeLogo.classList.add("show");
  setTimeout(()=>{
    document.body.classList.remove("intro");
    wipe.classList.remove("opening"); wipe.classList.add("leaving");
    wipeLogo.classList.remove("show"); wipeLogo.classList.add("hide");
    setTimeout(()=>{
      wipe.classList.remove("leaving"); wipeLogo.classList.remove("hide");
      wipeBusy=false; revealActivePage(); if(after) after();
    },380);
  },480);
}
if(wipeSwitch) wipeSwitch.addEventListener("click",()=>{
  wipeOn=!wipeOn; localStorage.setItem("netlab-wipe",wipeOn?"on":"off");
  wipeSwitch.setAttribute("aria-checked",wipeOn?"true":"false");
  toast(wipeOn?"过场动画已开启":"过场动画已关闭");
  if(wipeOn) playWipe(()=>{});   // 打开时现场演示一次
});
function animIcon(el,cls){ if(!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  el.addEventListener("animationend",()=>el.classList.remove(cls),{once:true}); }
function setBtn(btn,ico,label){
  const i=btn.querySelector(".btn-ico"), l=btn.querySelector(".btn-label");
  if(i) i.textContent=ico;
  if(l){ l.textContent=TX(label); l._src=label; if(l.firstChild) l.firstChild._src=label; }
}
function switchPage(key,btn){
  $$(".nav-item").forEach(b=>b.classList.toggle("active",b===btn));
  $$(".page").forEach(p=>{ p.classList.toggle("active",p.id==="page-"+key); p.classList.remove("reveal"); });
  setText($("#pageTitle"),PAGE_INFO[key][0]); setText($("#pageDesc"),PAGE_INFO[key][1]);
  if(key==="monitor") requestAnimationFrame(drawChart);
}
$$(".nav-item").forEach(btn=>btn.addEventListener("click",()=>{
  const key=btn.dataset.page;
  if(btn.classList.contains("active")) return;
  animIcon(btn.querySelector(".ico"),"pop");
  playWipe(()=>switchPage(key,btn));
}));
function buildFlap(){
  const el=$("#brandFlap"); if(!el || el.childElementCount) return;
  "NetLab".split("").forEach((ch,i)=>{ const s=document.createElement("span");
    s.className="flap"; s.textContent=ch; s.style.setProperty("--i",i); el.appendChild(s); });
}
function playFlap(){ const el=$("#brandFlap"); if(!el) return;
  el.classList.remove("flip-in"); void el.offsetWidth; el.classList.add("flip-in"); }
buildFlap();

/* ===== 数据请求 ===== */
async function api(path, options = {}) {
  try {
    const res = await fetch(path, options);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  } catch (e) {
    setStatus(TX("请求失败") + "：" + e.message, "bad");
    throw e;
  }
}
const post = (path, body) => api(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

/* ===== 主题 / 退出 ===== */
const savedTheme=localStorage.getItem("netlab-theme"); if(savedTheme==="dark") document.body.classList.add("dark");
$("#themeBtn").addEventListener("click",()=>{ document.body.classList.toggle("dark");
  localStorage.setItem("netlab-theme",document.body.classList.contains("dark")?"dark":"light"); requestAnimationFrame(drawChart); });
$("#quitBtn").addEventListener("click",async()=>{
  if(!confirm(TX("确定退出 NetLab？本地服务会被关闭。"))) return;
  try { await api("/api/shutdown", { method: "POST" }); } catch(e){}
  setStatus("已退出，可以关闭窗口", "bad");
});
DICT["已退出，可以关闭窗口"]={wen:"已退出，可以關閉窗口",en:"Exited — you can close the window"};

/* ===== 初始化信息 ===== */
async function initInfo() {
  const info = await api("/api/info");
  lastInfo = info;
  $("#side-ip").textContent = info.ip;
  setText($("#side-gw"), info.gw || "未识别");
  $("#side-host").textContent = info.host;
  const set = (key, val) => { const card = $(`.metric[data-key="${key}"]`); setText(card.querySelector(".m-value"), val || "未识别"); };
  set("ip", info.ip); set("mask", info.mask); set("gw", info.gw); set("dns", info.dns);
  $("#portHost").value = info.gw || "192.168.1.1";
  setStatus("就绪", "");
}
DICT["未识别"]={wen:"未識別",en:"Unidentified"};

/* ===== 数字滚动 ===== */
function rollNumber(el,target,dur=460){
  const unit=(String(target).replace(/[\d.]/g,"")||"").trim();
  const from=parseFloat((el.textContent||"").replace(/[^\d.]/g,""));
  const to=parseFloat(String(target).replace(/[^\d.]/g,""));
  if(isNaN(from)||isNaN(to)){ el.textContent=target; animIcon(el,"land"); return; }
  const decimals=(String(target).split(".")[1]||"").length;
  const t0=performance.now();
  const step=t=>{ const p=Math.min(1,(t-t0)/dur), e=1-Math.pow(1-p,3);
    const cur=from+(to-from)*e;
    el.textContent=(decimals?cur.toFixed(decimals):Math.round(cur))+(unit?" "+unit:"");
    if(p<1) requestAnimationFrame(step); else el.textContent=target; };
  requestAnimationFrame(step);
}

/* ===== 网络体检 + 预期对照 ===== */
$("#healthLog").textContent = "等待体检…";
function verdict(a, b, kind){
  return {a,b,kind};
}
function snark(label, exp, actual){
  // 生成风凉话：预期 vs 实际；返回 [模板 key, 参数]，供多语言重渲染与报告复用
  const e = exp ? parseFloat(exp) : null;
  const a = actual;
  if(e===null || isNaN(e)) return null;
  if(a===null) return ["{0}：你猜 {1} ms，结果压根没连上——期望越高，摔得越响。",[label,e]];
  const diff = a - e;
  if(Math.abs(diff)<=3) return ["{0}：你猜 {1}，实际 {2} ms。神算子，误差比容差还小。",[label,e,a]];
  if(diff>0) return ["{0}：你猜 {1}，实际 {2} ms，慢了 {3} ms。网络没跟你打招呼就提速失败。",[label,e,a,diff]];
  return ["{0}：你猜 {1}，实际 {2} ms，比你预估的快 {3} ms。它以沉默反驳了你的悲观。",[label,e,a,-diff]];
}
$("#healthBtn").addEventListener("click", async () => {
  const btn = $("#healthBtn");
  btn.disabled = true; $("#healthLog").textContent=""; log($("#healthLog"),"开始体检…"); setStatus("体检中…","busy");
  summaryState = { kind: "checking" };
  $$(".slight").forEach(el=>el.classList.remove("ok","bad"));
  renderSummary();
  let verdictLines = [];
  try {
    const r = await api("/api/health");
    const put = (key, value, ok, badge) => {
      const card = $(`.metric[data-key="${key}"]`), mv = card.querySelector(".m-value");
      rollNumber(mv, value); animIcon(mv,"land");
      setText(card.querySelector(".m-badge"), badge);
      card.classList.toggle("ok", ok===true); card.classList.toggle("bad", ok===false);
    };
    const gwMs = r.gateway.ok ? r.gateway.ms : null;
    const extMs = r.internet.ok ? r.internet.ms : null;
    put("gateway", r.gateway.ok ? gwMs+" ms" : "不可达", r.gateway.ok, r.gateway.ok?"● 正常":"● 异常");
    put("resolve", r.resolve.ok ? r.resolve.value : "解析失败", r.resolve.ok, r.resolve.ok?"● 正常":"● 异常");
    put("internet", r.internet.ok ? extMs+" ms" : "不可达", r.internet.ok, r.internet.ok?"● 正常":"● 异常");
    const all = r.gateway.ok && r.resolve.ok && r.internet.ok;
    updateSummary(r);
    log($("#healthLog"), "网关：{0}", r.gateway.ok ? gwMs+" ms" : TX("不可达"));
    log($("#healthLog"), "DNS 解析 www.baidu.com：{0}", r.resolve.ok ? r.resolve.value : TX("失败"));
    log($("#healthLog"), "外网 223.5.5.5：{0}", r.internet.ok ? extMs+" ms" : TX("不可达"));
    log($("#healthLog"), all ? "体检完成：全部正常 ✓" : "体检完成：存在异常，请看上方标记");
    setStatus(all ? "体检完成 · 全部正常" : "体检发现异常", all ? "" : "bad");
    // 预期对照
    const expGw=$("#expGw").value.trim(), expExt=$("#expExt").value.trim();
    const expDns=$("#expDns").value.trim(), expNet=$("#expNet").value.trim();
    if(expGw||expExt||expDns||expNet){
      const items=[];
      const g=snark(TX("网关"),expGw,gwMs); if(g) items.push(g);
      const x=snark(TX("外网"),expExt,extMs); if(x) items.push(x);
      if(expDns){ const guess=expDns.includes("败")||expDns.toLowerCase().includes("fail")?false:true;
        if(guess!==r.resolve.ok) items.push(["DNS：你说「{0}」，实际{1}。它偏偏不按你的剧本走。",[expDns,TX(r.resolve.ok?"解析成功":"解析失败")]]);
        else items.push(["DNS：你说「{0}」，实际也如此。难得一次意见一致。",[expDns]]); }
      if(expNet){ const guess=expNet.includes("断")||expNet.toLowerCase().includes("down")?false:true;
        if(guess!==r.internet.ok) items.push(["外网：你说「{0}」，实际{1}。现实又赢了你一局。",[expNet,TX(r.internet.ok?"通着":"断了")]]);
        else items.push(["外网：你说「{0}」，你赢了，这次它很给面子。",[expNet]]); }
      if(!items.length) items.push(["你没填预期，那就没得比——空白的答案永远不会被判错。",[]]);
      verdictLines = items;
      const panel=$("#verdictPanel"); panel.classList.remove("is-hidden");
      const v=$("#verdictText"); v.innerHTML="";
      items.forEach(([tpl,args])=>{ const d=document.createElement("div"); d.className="verdict-line";
        d.textContent=TF(tpl,...args); d._tpl=tpl; d._args=args; v.appendChild(d); });
      panel.classList.remove("enter"); void panel.offsetWidth; panel.classList.add("enter");
    } else {
      $("#verdictPanel").classList.add("is-hidden");
    }
    lastHealth = { time: r.time, info: lastInfo, r, verdict: verdictLines };
  } catch (e) {
    summaryState = { kind: "idle" }; renderSummary();
    log($("#healthLog"), "体检失败：{0}", e.message);
  } finally { btn.disabled = false; }
});
$("#copyReportBtn").addEventListener("click", async () => {
  if(!lastHealth){ toast("先做一次体检"); return; }
  const h = lastHealth, i = h.info || {}, NA = TX("未识别");
  const lines = [
    TF("NetLab 体检报告 · {0}", h.time),
    TF("本机 IP：{0}", i.ip || NA),
    TF("子网掩码：{0}", i.mask || NA),
    TF("默认网关：{0}", i.gw || NA),
    TF("DNS 服务器：{0}", i.dns || NA),
    TF("主机名：{0}", i.host || NA),
    TF("网关连通：{0}", h.r.gateway.ok ? h.r.gateway.ms + " ms" : TX("不可达")),
    TF("DNS 解析：{0}", h.r.resolve.ok ? h.r.resolve.value : TX("解析失败")),
    TF("外网连通：{0}", h.r.internet.ok ? h.r.internet.ms + " ms" : TX("不可达")),
  ];
  if(h.verdict.length){ lines.push(TX("预期对照：")); h.verdict.forEach(([tpl,args]) => lines.push("- " + TF(tpl,...args))); }
  const ok = await copyText(lines.join("\n"));
  if(ok){ setStatus("报告已复制", ""); toast("报告已复制"); }
  else { setStatus("复制失败，请手动选中文本", "bad"); }
});
DICT["先做一次体检"]={wen:"先做一次體檢",en:"Run a health check first"};
DICT["报告已复制"]={wen:"報告已複製",en:"Report copied"};
DICT["复制失败，请手动选中文本"]={wen:"複製失敗，請手動選中文本",en:"Copy failed — select the text manually"};

/* 动态拼接文案的可翻译模板：{0}… 为参数，切换语言时按当前语言重新组装 */
const TPL = {
  "开始体检…":{wen:"開始體檢…",en:"Starting checkup…"},
  "网关：{0}":{wen:"網關：{0}",en:"Gateway: {0}"},
  "DNS 解析 www.baidu.com：{0}":{wen:"DNS 解析 www.baidu.com：{0}",en:"DNS www.baidu.com: {0}"},
  "外网 223.5.5.5：{0}":{wen:"外網 223.5.5.5：{0}",en:"Internet 223.5.5.5: {0}"},
  "体检完成：全部正常 ✓":{wen:"體檢完成：全部正常 ✓",en:"Checkup done: all normal ✓"},
  "体检完成：存在异常，请看上方标记":{wen:"體檢完成：存在異常，請看上方標記",en:"Checkup done: issues found, see marks above"},
  "体检失败：{0}":{wen:"體檢失敗：{0}",en:"Checkup failed: {0}"},
  "体检完成 · 全部正常":{wen:"體檢完成 · 全部正常",en:"Checkup done · all normal"},
  "体检发现异常":{wen:"體檢發現異常",en:"Issues found"},
  "失败":{wen:"失敗",en:"Failed"}, "解析成功":{wen:"解析成功",en:"Resolved"},
  "通着":{wen:"通著",en:"Up"}, "断了":{wen:"斷了",en:"Down"},
  "{0}：你猜 {1} ms，结果压根没连上——期望越高，摔得越响。":{wen:"{0}：你猜 {1} ms，結果壓根沒連上——期望越高，摔得越響。",en:"{0}: you guessed {1} ms, but it never connected — the higher the hope, the harder the fall."},
  "{0}：你猜 {1}，实际 {2} ms。神算子，误差比容差还小。":{wen:"{0}：你猜 {1}，實際 {2} ms。神算子，誤差比容差還小。",en:"{0}: guessed {1}, actual {2} ms. Spot on — tighter than the tolerance."},
  "{0}：你猜 {1}，实际 {2} ms，慢了 {3} ms。网络没跟你打招呼就提速失败。":{wen:"{0}：你猜 {1}，實際 {2} ms，慢了 {3} ms。網絡沒跟你打招呼就提速失敗。",en:"{0}: guessed {1}, actual {2} ms, {3} ms slower. The network skipped the speedup without asking."},
  "{0}：你猜 {1}，实际 {2} ms，比你预估的快 {3} ms。它以沉默反驳了你的悲观。":{wen:"{0}：你猜 {1}，實際 {2} ms，比你預估的快 {3} ms。它以沉默反駁了你的悲觀。",en:"{0}: guessed {1}, actual {2} ms, {3} ms faster than expected. Silence refuted your pessimism."},
  "DNS：你说「{0}」，实际{1}。它偏偏不按你的剧本走。":{wen:"DNS：你說「{0}」，實際{1}。它偏偏不按你的劇本走。",en:"DNS: you said \"{0}\", but actually {1}. It refused to follow your script."},
  "DNS：你说「{0}」，实际也如此。难得一次意见一致。":{wen:"DNS：你說「{0}」，實際也如此。難得一次意見一致。",en:"DNS: you said \"{0}\", and so it was. Rare agreement."},
  "外网：你说「{0}」，实际{1}。现实又赢了你一局。":{wen:"外網：你說「{0}」，實際{1}。現實又贏了你一局。",en:"Internet: you said \"{0}\", but actually {1}. Reality wins again."},
  "外网：你说「{0}」，你赢了，这次它很给面子。":{wen:"外網：你說「{0}」，你贏了，這次它很給面子。",en:"Internet: you said \"{0}\" — you win, it played nice this time."},
  "你没填预期，那就没得比——空白的答案永远不会被判错。":{wen:"你沒填預期，那就沒得比——空白的答案永遠不會被判錯。",en:"You left expectations blank — nothing to compare, and a blank answer can never be wrong."},
  "预期对照：":{wen:"預期對照：",en:"Expectation vs Reality:"},
  "NetLab 体检报告 · {0}":{wen:"NetLab 體檢報告 · {0}",en:"NetLab checkup report · {0}"},
  "本机 IP：{0}":{wen:"本機 IP：{0}",en:"Local IP: {0}"},
  "子网掩码：{0}":{wen:"子網掩碼：{0}",en:"Subnet mask: {0}"},
  "默认网关：{0}":{wen:"默認網關：{0}",en:"Default gateway: {0}"},
  "DNS 服务器：{0}":{wen:"DNS 伺服器：{0}",en:"DNS server: {0}"},
  "主机名：{0}":{wen:"主機名：{0}",en:"Hostname: {0}"},
  "网关连通：{0}":{wen:"網關連通：{0}",en:"Gateway: {0}"},
  "DNS 解析：{0}":{wen:"DNS 解析：{0}",en:"DNS resolution: {0}"},
  "外网连通：{0}":{wen:"外網連通：{0}",en:"Internet: {0}"},
  "如 5":{wen:"如 5",en:"e.g. 5"}, "如 20":{wen:"如 20",en:"e.g. 20"},
  "如 正常 / 失败":{wen:"如 正常 / 失敗",en:"e.g. OK / Fail"},
  "如 通 / 断":{wen:"如 通 / 斷",en:"e.g. Up / Down"},
  "如 D:/共享文件夹":{wen:"如 D:/共享資料夾",en:"e.g. D:/SharedFolder"},
  "给这次折腾起个名字":{wen:"給這次折騰起個名字",en:"Name this tinkering"},
  "随手记下命令、踩坑和灵感…":{wen:"隨手記下命令、踩坑和靈感…",en:"Commands, pitfalls, ideas…"},
  "等待体检":{wen:"等待體檢",en:"Awaiting checkup"},
  "点「开始体检」，一句话看懂网络状态":{wen:"點「開始體檢」，一句話看懂網絡狀態",en:"Hit Start Checkup for a one-line verdict"},
  "正在体检…":{wen:"正在體檢…",en:"Checking…"},
  "依次探测网关、DNS 与外网，全程只读":{wen:"依次探測網關、DNS 與外網，全程唯讀",en:"Probing gateway, DNS and internet — read-only throughout"},
  "一路畅通":{wen:"一路暢通",en:"All clear"},
  "网关、DNS、外网都在线，今天网络很给面子":{wen:"網關、DNS、外網都在線，今天網絡很給面子",en:"Gateway, DNS and internet are all up — your network is behaving"},
  "能通，但有点喘":{wen:"能通，但有點喘",en:"Up, but a bit winded"},
  "外网延迟 {0} ms，还能用，就是不太利索":{wen:"外網延遲 {0} ms，還能用，就是不太利索",en:"Internet latency {0} ms — usable, just not snappy"},
  "卡在门口":{wen:"卡在門口",en:"Stuck at the door"},
  "网关没回应，先看光猫和路由器":{wen:"網關沒回應，先看光貓和路由器",en:"No gateway reply — check the modem and router first"},
  "地址本失灵":{wen:"地址本失靈",en:"Address book failed"},
  "网关通着，但域名解析失败":{wen:"網關通著，但域名解析失敗",en:"Gateway is up, but domain resolution failed"},
  "出了门就断":{wen:"出了門就斷",en:"Drops right outside"},
  "网关能到，外网不通":{wen:"網關能到，外網不通",en:"Gateway reachable, internet unreachable"},
  "不止一处掉链子":{wen:"不止一處掉鏈子",en:"More than one link is broken"},
  "看下面标红的项，先解决网关再看其他":{wen:"看下面標紅的項，先解決網關再看其他",en:"See the red marks below — fix the gateway first"},
};
Object.assign(DICT, TPL);

/* ===== 体检结论条：一句话看懂网络状态 ===== */
let summaryState = { kind: "idle", extMs: null };
function summaryText(){
  const k = summaryState.kind, a = [];
  if(k==="checking") return ["正在体检…","依次探测网关、DNS 与外网，全程只读",a,"◌","busy"];
  if(k==="ok") return ["一路畅通","网关、DNS、外网都在线，今天网络很给面子",a,"✓","ok"];
  if(k==="slow") return ["能通，但有点喘","外网延迟 {0} ms，还能用，就是不太利索",[summaryState.extMs],"!","warn"];
  if(k==="gw") return ["卡在门口","网关没回应，先看光猫和路由器",a,"✕","bad"];
  if(k==="dns") return ["地址本失灵","网关通着，但域名解析失败",a,"✕","bad"];
  if(k==="ext") return ["出了门就断","网关能到，外网不通",a,"✕","bad"];
  if(k==="multi") return ["不止一处掉链子","看下面标红的项，先解决网关再看其他",a,"✕","bad"];
  return ["等待体检","点「开始体检」，一句话看懂网络状态",a,"◎","idle"];
}
function renderSummary(){
  const [title, tip, args, ico, state] = summaryText();
  setText($("#summaryTitle"), title);
  const tipEl = $("#summaryTip");
  tipEl._src = tip; tipEl._dyn = () => TF(tip, ...args);
  tipEl.textContent = tipEl._dyn();
  $("#summaryIco").textContent = ico;
  $("#summaryBar").dataset.state = state;
}
function updateSummary(r){
  const bad = [!r.gateway.ok, !r.resolve.ok, !r.internet.ok];
  if(bad.filter(Boolean).length >= 2 && r.gateway.ok) summaryState = { kind: "multi" };
  else if(!r.gateway.ok) summaryState = { kind: "gw" };
  else if(!r.resolve.ok) summaryState = { kind: "dns" };
  else if(!r.internet.ok) summaryState = { kind: "ext" };
  else if(r.internet.ms > 150) summaryState = { kind: "slow", extMs: r.internet.ms };
  else summaryState = { kind: "ok" };
  const lights = { gateway:r.gateway.ok, resolve:r.resolve.ok, internet:r.internet.ok };
  $$(".slight").forEach(el=>{ el.classList.remove("ok","bad"); el.classList.add(lights[el.dataset.k]?"ok":"bad"); });
  renderSummary();
}

/* ===== 实时监控 ===== */
let monTimer = null, gwSeries = [], extSeries = [], pingCount = 0, lossCount = 0;
$("#monitorBtn").addEventListener("click", () => {
  if (monTimer) {
    clearInterval(monTimer); monTimer=null; setBtn($("#monitorBtn"),"▶","开始监控");
    $("#monitorBtn").classList.add("primary"); log($("#monitorLog"),"监控已停止"); setStatus("监控已停止",""); return;
  }
  gwSeries=[];extSeries=[];pingCount=0;lossCount=0; $("#monitorLog").textContent="";
  log($("#monitorLog"),"监控启动：网关 + 外网 223.5.5.5");
  setBtn($("#monitorBtn"),"■","停止监控"); $("#monitorBtn").classList.remove("primary"); setStatus("监控中…","busy");
  tickMonitor(); monTimer=setInterval(tickMonitor,2000);
});
async function tickMonitor() {
  try {
    const r = await api("/api/tick");
    gwSeries.push(r.gateway.ok ? r.gateway.ms : null);
    extSeries.push(r.internet.ok ? r.internet.ms : null);
    if(gwSeries.length>60){gwSeries.shift();extSeries.shift();}
    pingCount++;
    if(!r.gateway.ok){lossCount++;log($("#monitorLog"),`网关 ${r.gw_host} 无响应`);}
    if(!r.internet.ok){lossCount++;log($("#monitorLog"),"外网 223.5.5.5 无响应");}
    const last=a=>{for(let i=a.length-1;i>=0;i--)if(a[i]!==null)return a[i];return "--";};
    setDyn($("#monitorStats"),()=>TX("网关")+" "+last(gwSeries)+" ms  |  "+TX("外网")+" "+last(extSeries)+" ms  |  "+TX("丢包")+" "+lossCount+"/"+pingCount);
    setStatus(r.gateway.ok&&r.internet.ok?"监控中 · 正常":"监控中 · 异常",r.gateway.ok&&r.internet.ok?"":"bad");
    drawChart();
  } catch(e) { log($("#monitorLog"),"探测失败："+e.message); }
}
DICT["丢包"]={wen:"丟包",en:"Loss"}; DICT["外网"]={wen:"外網",en:"Internet"}; DICT["网关"]={wen:"網關",en:"Gateway"};
function drawChart() {
  const cv=$("#chart"); if(!cv||!cv.offsetParent) return;
  const dpr=window.devicePixelRatio||1, w=cv.clientWidth, h=cv.clientHeight;
  cv.width=w*dpr; cv.height=h*dpr; const ctx=cv.getContext("2d"); ctx.scale(dpr,dpr); ctx.clearRect(0,0,w,h);
  const pad={l:38,r:12,t:12,b:24}, cw=w-pad.l-pad.r, ch=h-pad.t-pad.b;
  const css=getComputedStyle(document.body);
  const grid=css.getPropertyValue("--line").trim(), muted=css.getPropertyValue("--muted").trim();
  const cyan=css.getPropertyValue("--chart-gw").trim(), green=css.getPropertyValue("--chart-ext").trim();
  const vals=[...gwSeries,...extSeries].filter(v=>v!==null);
  const maxY=Math.max(50,Math.ceil(Math.max(...vals,0)/20)*20+20);
  ctx.font="10px Consolas,monospace"; ctx.strokeStyle=grid; ctx.fillStyle=muted;
  for(let i=0;i<=4;i++){ const y=pad.t+ch-ch*i/4; ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke();
    ctx.fillText(String(Math.round(maxY*i/4)),6,y+3); }
  ctx.fillStyle=muted; ctx.fillText(TX("60 次采样前"),pad.l,h-6); ctx.textAlign="right";ctx.fillText(TX("现在"),w-pad.r,h-6);ctx.textAlign="left";
  const drawLine=(arr,color)=>{ ctx.strokeStyle=color;ctx.lineWidth=2;ctx.lineJoin="round";ctx.beginPath();let started=false;
    arr.forEach((v,i)=>{ if(v===null){started=false;return;} const x=pad.l+cw*(arr.length===1?1:i/(arr.length-1));
      const y=pad.t+ch-Math.min(v,maxY)/maxY*ch; if(!started){ctx.moveTo(x,y);started=true;}else ctx.lineTo(x,y); }); ctx.stroke();
    const li=arr.reduce((a,v,i)=>v!==null?i:a,-1);
    if(li>=0){const x=pad.l+cw*(arr.length===1?1:li/(arr.length-1)),y=pad.t+ch-Math.min(arr[li],maxY)/maxY*ch;
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,3.5,0,Math.PI*2);ctx.fill();} };
  drawLine(gwSeries,cyan); drawLine(extSeries,green);
}
DICT["60 次采样前"]={wen:"60 次採樣前",en:"60 samples ago"}; DICT["现在"]={wen:"現在",en:"Now"};
window.addEventListener("resize",()=>requestAnimationFrame(drawChart));

/* ===== 设备扫描 ===== */
$("#deviceBtn").addEventListener("click", async () => {
  const btn=$("#deviceBtn"); btn.disabled=true; setStatus("扫描中…","busy");
  try {
    const r = await api("/api/arp");
    const body=$("#deviceBody"); body.innerHTML="";
    r.devices.forEach((d,i)=>{ const tr=document.createElement("tr");
      const tag=d.ip===r.self?"tag-self":(d.ip===r.gw?"tag-gw":"");
      const mark=d.ip===r.self?TX("本机"):(d.ip===r.gw?TX("网关"):TX("设备"));
      tr.innerHTML=`<td>${esc(d.ip)}</td><td>${esc(d.mac)}</td><td>${esc(d.vendor)}</td><td>${esc(d.type)}</td><td class="${tag}">${mark}</td>`;
      localize(tr); tr.classList.add("enter"); tr.style.setProperty("--step",i); body.appendChild(tr); });
    if(!r.devices.length) body.innerHTML=`<tr><td colspan="5" class="empty">${TX("ARP 表里暂时没有设备")}</td></tr>`;
    setDyn($("#deviceCount"),()=>TX("共")+" "+r.devices.length+" "+TX("台设备"));
    setStatus("扫描完成","");
  } catch(e){} finally { btn.disabled=false; }
});
DICT["本机"]={wen:"本機",en:"Self"}; DICT["设备"]={wen:"設備",en:"Device"};
DICT["ARP 表里暂时没有设备"]={wen:"ARP 表裡暫時沒有設備",en:"No devices in ARP cache"};
DICT["共"]={wen:"共",en:""}; DICT["台设备"]={wen:"台設備",en:" devices"}; DICT["扫描完成"]={wen:"掃描完成",en:"Scan done"};

/* ===== 端口探测 ===== */
$("#portBtn").addEventListener("click", async () => {
  const host=$("#portHost").value.trim();
  const ports=$("#portList").value.split(",").map(x=>parseInt(x.trim())).filter(x=>!isNaN(x)&&x>0&&x<65536);
  if(!host||!ports.length){ toast("请填写目标主机和至少一个有效端口"); return; }
  const btn=$("#portBtn"); btn.disabled=true; $("#portProgress").style.width="0%"; $("#portBody").innerHTML=""; setStatus("探测中…","busy");
  try {
    const r = await api(`/api/ports?host=${encodeURIComponent(host)}&ports=${ports.join(",")}`);
    r.results.forEach((p,i)=>{ const tr=document.createElement("tr");
      tr.className="enter"; tr.style.setProperty("--step",i);
      tr.innerHTML=`<td>${p.port}</td><td class="${p.open?"open":"closed"}">${p.open?TX("开放"):TX("关闭")}</td><td>${esc(p.service)}</td>`;
      localize(tr); $("#portBody").appendChild(tr);
      $("#portProgress").style.width=((i+1)/r.results.length*100)+"%"; });
    const open=r.results.filter(p=>p.open).length;
    setStatus(TX("探测完成")+" · "+open+" "+TX("个端口开放"),open?"warn":"");
  } catch(e){} finally { btn.disabled=false; }
});
DICT["请填写目标主机和至少一个有效端口"]={wen:"請填寫目標主機和至少一個有效端口",en:"Enter a host and at least one valid port"};
DICT["探测完成"]={wen:"探測完成",en:"Probe done"}; DICT["个端口开放"]={wen:"個端口開放",en:" ports open"};
$$(".preset-row .mini-btn").forEach(btn=>btn.addEventListener("click",()=>{
  $("#portList").value = btn.dataset.ports || "";
}));

/* ===== 本地服务 ===== */
$("#srvBtn").addEventListener("click", async () => {
  const btn=$("#srvBtn");
  if(btn.dataset.running==="1"){
    await post("/api/file-server/stop",{});
    btn.dataset.running="0"; setBtn(btn,"▶","启动服务"); btn.classList.add("primary");
    setText($("#srvUrl"),"服务未启动"); $("#srvUrl").removeAttribute("data-live"); $("#srvUrl").classList.remove("running");
    log($("#srvLog"),"服务已停止"); setStatus("本地服务已停止",""); return;
  }
  const path=$("#srvDir").value.trim(), port=parseInt($("#srvPort").value.trim());
  if(!path||isNaN(port)){ toast("请填写目录和有效端口"); return; }
  btn.disabled=true;
  try {
    const r = await post("/api/file-server/start",{path,port});
    btn.dataset.running="1"; setBtn(btn,"■","停止服务"); btn.classList.remove("primary");
    $("#srvUrl").textContent=`http://127.0.0.1:${r.port}     ${r.lan}`; $("#srvUrl").dataset.live="1"; $("#srvUrl").classList.add("running");
    log($("#srvLog"),`服务启动，目录：${path}`); setStatus("本地服务运行中","");
  } catch(e){ log($("#srvLog"),"启动失败："+e.message); }
  finally { btn.disabled=false; }
});
DICT["请填写目录和有效端口"]={wen:"請填寫目錄和有效端口",en:"Enter a folder and a valid port"};
DICT["服务已停止"]={wen:"服務已停止",en:"Service stopped"}; DICT["本地服务已停止"]={wen:"本地服務已停止",en:"Local service stopped"};
DICT["服务启动，目录："]={wen:"服務啟動，目錄：",en:"Service started, folder: "};
DICT["本地服务运行中"]={wen:"本地服務運行中",en:"Local service running"}; DICT["启动失败："]={wen:"啟動失敗：",en:"Start failed: "};
$("#copyBtn").addEventListener("click",async()=>{
  const url=$("#srvUrl").dataset.live==="1" ? $("#srvUrl").textContent.split(/\s+/).filter(x=>x.startsWith("http"))[0] : null;
  if(!url){ toast("服务还没启动，没有链接可复制"); return; }
  const ok = await copyText(url);
  setStatus(ok ? "链接已复制" : "复制失败，请手动选中文本", ok ? "" : "bad");
});
DICT["服务还没启动，没有链接可复制"]={wen:"服務還沒啟動，沒有連結可複製",en:"Service not started, nothing to copy"}; DICT["链接已复制"]={wen:"連結已複製",en:"Link copied"};
$("#openBtn").addEventListener("click",()=>{
  const url=$("#srvUrl").dataset.live==="1" ? $("#srvUrl").textContent.split(/\s+/).filter(x=>x.startsWith("http"))[0] : null;
  if(!url){ toast("服务还没启动"); return; }
  window.open(url,"_blank");
});
DICT["服务还没启动"]={wen:"服務還沒啟動",en:"Service not started"};

/* ===== 折腾日志（真持久化） ===== */
let notes=[], currentId=null;
async function loadNotes(){ notes=(await api("/api/notes")).notes; renderNotes(); }
function renderNotes(){
  const list=$("#noteList"); list.innerHTML="";
  notes.forEach(n=>{ const d=document.createElement("div"); d.className="note-item"+(n.id===currentId?" active":"");
    d.textContent=TX(n.title); d._src=n.title; if(d.firstChild) d.firstChild._src=n.title; d.title=TX(n.title);
    d.addEventListener("click",()=>{ currentId=n.id; $("#noteTitle").value=n.title; $("#noteBody").value=n.body; renderNotes(); });
    list.appendChild(d); });
}
$("#newNoteBtn").addEventListener("click",()=>{ currentId=null; $("#noteTitle").value=""; $("#noteBody").value=""; $("#noteTitle").focus(); renderNotes(); });
$("#saveNoteBtn").addEventListener("click",async()=>{
  if(currentId==="__quick__"){ toast("内置速查表只读，点「新建记录」写自己的"); return; }
  const body={id:currentId||undefined,title:$("#noteTitle").value.trim()||"未命名",body:$("#noteBody").value};
  const r=await post("/api/notes",body); currentId=r.id; await loadNotes(); setStatus("记录已保存","");
});
DICT["内置速查表只读，点「新建记录」写自己的"]={wen:"內建速查表唯讀，點「新建記錄」寫自己的",en:"Built-in cheat sheet is read-only"};
DICT["未命名"]={wen:"未命名",en:"Untitled"}; DICT["记录已保存"]={wen:"記錄已保存",en:"Note saved"}; DICT["记录已删除"]={wen:"記錄已刪除",en:"Note deleted"};
$("#delNoteBtn").addEventListener("click",async()=>{
  if(!currentId){ toast("先选中一条记录"); return; }
  if(currentId==="__quick__"){ toast("内置速查表不能删"); return; }
  if(!confirm(TX("确定删除这条记录？"))) return;
  await api("/api/notes?id="+encodeURIComponent(currentId),{method:"DELETE"});
  currentId=null; $("#noteTitle").value=""; $("#noteBody").value=""; await loadNotes(); setStatus("记录已删除","");
});
DICT["先选中一条记录"]={wen:"先選中一條記錄",en:"Select a note first"}; DICT["内置速查表不能删"]={wen:"內建速查表不能刪",en:"Built-in cheat sheet can't be deleted"};

/* ===== 工具 ===== */
function esc(s){ return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
async function copyText(text){
  try{
    if(navigator.clipboard && window.isSecureContext){ await navigator.clipboard.writeText(text); return true; }
  }catch(e){}
  try{
    const ta=document.createElement("textarea");
    ta.value=text; ta.style.cssText="position:fixed;top:-9999px;left:-9999px;opacity:0";
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, ta.value.length);
    const ok=document.execCommand("copy"); ta.remove(); return ok;
  }catch(e){ return false; }
}

/* ===== 窗口约束：面板尺寸由启动器固定，不提供全屏入口 ===== */
window.addEventListener("keydown",e=>{
  if(e.key==="F11" || (e.altKey && e.key==="Enter")){ e.preventDefault(); e.stopPropagation(); }
},true);

/* ===== 局域网访问：隐藏管理操作，只留只读探测 ===== */
(function restrictRemote(){
  const h=location.hostname;
  const local=(h==="localhost"||h==="127.0.0.1"||h==="::1"||location.protocol==="file:");
  if(local) return;
  const q=$("#quitBtn"); if(q) q.remove();
  const navServer=document.querySelector('.nav-item[data-page="server"]');
  if(navServer) navServer.remove();
  // 若当前正停在管理页，切回体检
  if($(".page.active")?.id==="page-server"){
    const health=document.querySelector('.nav-item[data-page="health"]'); if(health) health.click();
  }
})();

/* ===== 启动：缓存原文 → 应用语言 → 加载数据 → 开场过场门控 ===== */
walkText(n=>{ cacheSrc(n); });
$$("[placeholder]").forEach(el=>{ el._phSrc=el.placeholder; });
applyLang();
initInfo().then(loadNotes).catch(()=>{});
// 开场彩虹直接满屏，退场后主界面才入场
playIntroWipe(()=>setTimeout(playFlap, 240));
