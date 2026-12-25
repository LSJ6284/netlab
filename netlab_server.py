# -*- coding: utf-8 -*-
"""
NetLab 控制台 v1.0 - 本地后端
纯 Python 标准库，提供静态页面和只读网络探测 API
"""
import os
import re
import json
import time
import socket
import subprocess
import threading
import webbrowser
from datetime import datetime
from functools import partial
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
from concurrent.futures import ThreadPoolExecutor

BASE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(BASE, "web")
DATA = os.path.join(BASE, "netlab_data")
NOTES_FILE = os.path.join(DATA, "notes.json")
os.makedirs(WEB, exist_ok=True)
os.makedirs(DATA, exist_ok=True)

PORT = 8765
file_server = None
file_thread = None
httpd = None


# ---------------------------------------------------------------- 网络工具（只读）
def run_cmd(args, timeout=6):
    try:
        r = subprocess.run(args, capture_output=True, timeout=timeout)
        return (r.stdout + r.stderr).decode("gbk", errors="ignore")
    except Exception:
        return ""


def local_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("223.5.5.5", 80))
        return s.getsockname()[0]
    except Exception:
        return "127.0.0.1"
    finally:
        s.close()


def net_info():
    txt = run_cmd(["ipconfig", "/all"])
    def find(*names):
        for n in names:
            m = re.search(r"(?:%s)[^\n:]*:\s*([\d.]+)" % re.escape(n), txt)
            if m and not m.group(1).startswith("127."):
                return m.group(1)
        return ""
    return {"ip": local_ip(), "mask": find("子网掩码", "Subnet Mask"),
            "gw": find("默认网关", "Default Gateway"),
            "dns": find("DNS 服务器", "DNS Servers"),
            "host": socket.gethostname()}


def ping_once(host, timeout_ms=900):
    txt = run_cmd(["ping", "-n", "1", "-w", str(timeout_ms), str(host)], timeout=4)
    m = re.search(r"(?:时间|time)\s*[=＝]\s*(\d+)\s*ms|(?:time|时间)\s*<\s*(\d+)\s*ms", txt, re.I)
    if m:
        return {"ok": True, "ms": int(m.group(1) or m.group(2))}
    return {"ok": False, "ms": None}


def dns_resolve(name="www.baidu.com"):
    try:
        with ThreadPoolExecutor(max_workers=1) as ex:
            ip = ex.submit(socket.gethostbyname, name).result(timeout=2.5)
        return {"ok": True, "value": ip}
    except Exception:
        return {"ok": False, "value": "解析失败"}


def health_check():
    info = net_info()
    gw = ping_once(info["gw"]) if info["gw"] else {"ok": False, "ms": None}
    dns = dns_resolve()
    ext = ping_once("223.5.5.5")
    return {"time": datetime.now().strftime("%H:%M:%S"),
            "gateway": gw, "resolve": dns, "internet": ext}


def tick():
    info = net_info_min()
    gw = ping_once(info["gw"] or "192.168.1.1")
    ext = ping_once("223.5.5.5")
    return {"time": datetime.now().strftime("%H:%M:%S"),
            "gateway": gw, "internet": ext, "gw_host": info["gw"]}


def net_info_min():
    txt = run_cmd(["ipconfig"])
    m = re.search(r"(?:默认网关|Default Gateway)[^\n:]*:\s*([\d.]+)", txt)
    return {"gw": m.group(1) if m else ""}


OUI = {
    "00:1A:2B": "Cisco", "00:1B:21": "Intel", "00:1D:7D": "Apple",
    "00:21:6A": "Dell", "00:50:56": "VMware", "08:00:27": "VirtualBox",
    "14:CC:20": "TP-Link", "24:4B:FE": "Huawei", "34:36:3B": "Xiaomi",
    "3C:71:BF": "Xiaomi", "50:EB:F6": "Huawei", "60:38:E0": "Ubiquiti",
    "70:85:C2": "ASUS", "80:2A:A8": "Ubiquiti", "AC:84:C6": "TP-Link",
    "B0:95:FC": "Xiaomi", "C8:3A:35": "Samsung", "D8:3A:DD": "Apple",
    "E4:F8:9C": "Huawei", "FC:FB:FB": "Xiaomi",
}


def arp_devices():
    txt = run_cmd(["arp", "-a"])
    out = []
    for line in txt.splitlines():
        m = re.match(r"\s*(\d+\.\d+\.\d+\.\d+)\s+([0-9A-Fa-f\-]{17})\s+(\S+)", line)
        if not m:
            continue
        ip, mac, typ = m.groups()
        if ip.startswith(("224.", "239.")) or ip.endswith(".255"):
            continue
        mac = mac.upper().replace("-", ":")
        out.append({"ip": ip, "mac": mac, "vendor": OUI.get(mac[:8], "未知厂商"), "type": typ})
    return out


SERVICES = {21: "FTP", 22: "SSH", 23: "Telnet", 53: "DNS", 80: "HTTP",
            443: "HTTPS", 445: "SMB", 3306: "MySQL", 3389: "RDP",
            5432: "PostgreSQL", 5900: "VNC", 8080: "HTTP-Alt", 8888: "HTTP-Alt"}


def scan_ports(host, ports):
    def one(p):
        ok = False
        try:
            with socket.create_connection((host, p), timeout=0.6):
                ok = True
        except Exception:
            pass
        return {"port": p, "open": ok, "service": SERVICES.get(p, "—")}
    with ThreadPoolExecutor(max_workers=12) as ex:
        return list(ex.map(one, ports))


# ---------------------------------------------------------------- 笔记
def read_notes():
    try:
        if os.path.exists(NOTES_FILE):
            with open(NOTES_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
    except Exception:
        pass
    return []


def write_notes(notes):
    with open(NOTES_FILE, "w", encoding="utf-8") as f:
        json.dump(notes, f, ensure_ascii=False, indent=2)


def ensure_quick():
    notes = read_notes()
    quick = {"id": "__quick__", "title": "★ 常用命令速查（内置）",
             "body": ("ipconfig /all          查看完整网络配置\n"
                      "arp -a                 查看局域网 ARP 缓存\n"
                      "route print            查看路由表\n"
                      "netstat -ano           查看所有连接与端口\n"
                      "tracert 223.5.5.5      路由追踪\n"
                      "nslookup baidu.com     DNS 查询\n"
                      "ping -n 1 -w 1000 X    单次 ping，超时 1 秒\n"
                      "ipconfig /flushdns     清空 DNS 缓存（安全）\n")}
    if not any(n.get("id") == "__quick__" for n in notes):
        notes.insert(0, quick)
        write_notes(notes)
    return notes


# ---------------------------------------------------------------- HTTP
class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def send_json(self, data, code=200):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def send_file(self, name, ctype):
        path = os.path.join(WEB, name)
        if not os.path.exists(path):
            self.send_error(404)
            return
        with open(path, "rb") as f:
            body = f.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def body_json(self):
        try:
            n = int(self.headers.get("Content-Length", 0))
            return json.loads(self.rfile.read(n).decode("utf-8"))
        except Exception:
            return {}

    def local_only(self):
        """管理类操作只允许本机来源，与前端远端隐藏管理项保持一致。"""
        peer = self.client_address[0] if self.client_address else ""
        if peer in ("127.0.0.1", "::1", "::ffff:127.0.0.1", "localhost"):
            return True
        self.send_json({"error": "仅本机可执行管理操作"}, 403)
        return False

    def do_GET(self):
        u = urlparse(self.path)
        path, qs = u.path, parse_qs(u.query)
        if path in ("/", "/index.html"):
            return self.send_file("index.html", "text/html; charset=utf-8")
        if path == "/style.css":
            return self.send_file("style.css", "text/css; charset=utf-8")
        if path == "/app.js":
            return self.send_file("app.js", "application/javascript; charset=utf-8")
        if path in ("/logo.svg", "/favicon.ico"):
            return self.send_file("logo.svg", "image/svg+xml")
        if path == "/api/info":
            return self.send_json(net_info())
        if path == "/api/health":
            return self.send_json(health_check())
        if path == "/api/tick":
            return self.send_json(tick())
        if path == "/api/arp":
            return self.send_json({"devices": arp_devices(), "self": local_ip(),
                                   "gw": net_info_min()["gw"]})
        if path == "/api/ports":
            host = qs.get("host", [""])[0]
            try:
                ports = [int(x) for x in qs.get("ports", [""])[0].split(",") if x.strip()]
            except ValueError:
                ports = []
            if not host or not ports:
                return self.send_json({"error": "参数不完整"}, 400)
            if len(ports) > 80:
                ports = ports[:80]
            return self.send_json({"results": scan_ports(host, ports)})
        if path == "/api/notes":
            return self.send_json({"notes": ensure_quick()})
        if path == "/api/file-server/status":
            return self.send_json({"running": file_server is not None})
        self.send_error(404)

    def do_POST(self):
        global file_server, file_thread
        path = urlparse(self.path).path
        if path in ("/api/notes", "/api/file-server/start",
                    "/api/file-server/stop", "/api/shutdown"):
            if not self.local_only():
                return
        if path == "/api/notes":
            data = self.body_json()
            notes = read_notes()
            nid = data.get("id")
            if nid:
                for n in notes:
                    if n.get("id") == nid:
                        n["title"] = data.get("title", n.get("title", ""))
                        n["body"] = data.get("body", n.get("body", ""))
                        break
            else:
                nid = datetime.now().strftime("%Y%m%d%H%M%S")
                notes.append({"id": nid, "title": data.get("title", "未命名"),
                              "body": data.get("body", "")})
            write_notes(notes)
            return self.send_json({"ok": True, "id": nid})
        if path == "/api/file-server/start":
            data = self.body_json()
            directory = data.get("path", BASE)
            try:
                port = int(data.get("port", 8000))
            except (ValueError, TypeError):
                return self.send_json({"error": "端口无效"}, 400)
            if not os.path.isdir(directory):
                return self.send_json({"error": "目录不存在"}, 400)
            if file_server:
                return self.send_json({"error": "已在运行"}, 400)
            class Quiet(SimpleHTTPRequestHandler):
                def log_message(self, fmt, *args):
                    pass
            try:
                file_server = ThreadingHTTPServer(("0.0.0.0", port),
                                                  partial(Quiet, directory=directory))
            except OSError as e:
                return self.send_json({"error": str(e)}, 400)
            file_thread = threading.Thread(target=file_server.serve_forever, daemon=True)
            file_thread.start()
            return self.send_json({"ok": True, "port": port,
                                   "lan": f"http://{local_ip()}:{port}"})
        if path == "/api/file-server/stop":
            if file_server:
                file_server.shutdown()
                file_server.server_close()
                file_server = None
            return self.send_json({"ok": True})
        if path == "/api/shutdown":
            self.send_json({"ok": True})
            threading.Thread(target=lambda: (time.sleep(0.3), httpd.shutdown()),
                             daemon=True).start()
            return
        self.send_error(404)

    def do_DELETE(self):
        if urlparse(self.path).path == "/api/notes":
            if not self.local_only():
                return
            nid = parse_qs(urlparse(self.path).query).get("id", [""])[0]
            notes = [n for n in read_notes() if n.get("id") != nid]
            write_notes(notes)
            return self.send_json({"ok": True})
        self.send_error(404)


# ---------------------------------------------------------------- 应用窗口
# 固定尺寸、不可最大化、不可缩放、不可全屏。
# 专业诊断工具大多如此：窗口是仪器面板，不是可拉伸的网页。
WIN_W, WIN_H = 940, 620


def _window_position():
    """按屏幕尺寸计算居中坐标。"""
    if os.name == "nt":
        import ctypes
        u = ctypes.windll.user32
        sw, sh = u.GetSystemMetrics(0), u.GetSystemMetrics(1)
        return max(0, (sw - WIN_W) // 2), max(0, (sh - WIN_H) // 2)
    return 120, 60


def _find_app_window(pid, timeout=15):
    """等 app 窗口出现，按标题 + Chromium 窗口类定位，优先匹配本次启动的进程。"""
    import ctypes
    from ctypes import wintypes
    u = ctypes.windll.user32
    CB = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)
    hits = []

    u.GetWindowRect.argtypes = [wintypes.HWND, ctypes.POINTER(wintypes.RECT)]

    def cb(hwnd, _):
        if not u.IsWindowVisible(hwnd):
            return True
        title = ctypes.create_unicode_buffer(256)
        u.GetWindowTextW(hwnd, title, 256)
        if "NetLab" not in title.value:
            return True
        cls = ctypes.create_unicode_buffer(256)
        u.GetClassNameW(hwnd, cls, 256)
        if cls.value != "Chrome_WidgetWin_1":
            return True
        r = wintypes.RECT()
        u.GetWindowRect(hwnd, ctypes.byref(r))
        if r.right - r.left < 400:  # 排除 Chromium 的隐藏辅助窗口
            return True
        wpid = wintypes.DWORD()
        u.GetWindowThreadProcessId(hwnd, ctypes.byref(wpid))
        hits.append((hwnd, wpid.value))
        return True

    proc = CB(cb)
    end = time.time() + timeout
    while time.time() < end and not hits:
        u.EnumWindows(proc, 0)
        if not hits:
            time.sleep(0.25)
    if not hits:
        return None
    for hwnd, wpid in hits:
        if wpid == pid:
            return hwnd
    return hits[0][0]


def _lock_window(hwnd):
    """移除最大化按钮与可缩放边框，并持续钳制尺寸直到窗口关闭。"""
    import ctypes
    from ctypes import wintypes
    u = ctypes.windll.user32
    u.GetWindowLongW.restype = ctypes.c_long
    u.GetWindowLongW.argtypes = [wintypes.HWND, ctypes.c_int]
    u.SetWindowLongW.restype = ctypes.c_long
    u.SetWindowLongW.argtypes = [wintypes.HWND, ctypes.c_int, ctypes.c_long]
    u.GetWindowRect.argtypes = [wintypes.HWND, ctypes.POINTER(wintypes.RECT)]
    u.SetWindowPos.argtypes = [wintypes.HWND, wintypes.HWND, ctypes.c_int,
                               ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_uint]
    u.IsZoomed.argtypes = [wintypes.HWND]
    u.ShowWindow.argtypes = [wintypes.HWND, ctypes.c_int]
    u.IsWindow.argtypes = [wintypes.HWND]

    GWL_STYLE = -16
    WS_MAXIMIZEBOX, WS_THICKFRAME = 0x00010000, 0x00040000
    SWP_NOSIZE, SWP_NOMOVE, SWP_NOZORDER, SWP_NOACTIVATE, SWP_FRAMECHANGED = (
        0x0001, 0x0002, 0x0004, 0x0010, 0x0020)
    SW_RESTORE = 9

    style = u.GetWindowLongW(hwnd, GWL_STYLE)
    u.SetWindowLongW(hwnd, GWL_STYLE, style & ~WS_MAXIMIZEBOX & ~WS_THICKFRAME)
    u.SetWindowPos(hwnd, None, 0, 0, 0, 0,
                   SWP_NOSIZE | SWP_NOMOVE | SWP_NOZORDER | SWP_NOACTIVATE | SWP_FRAMECHANGED)
    # Chromium 常忽略 --window-position，这里主动居中并设定最终尺寸
    sw, sh = u.GetSystemMetrics(0), u.GetSystemMetrics(1)
    x, y = max(0, (sw - WIN_W) // 2), max(0, (sh - WIN_H) // 2)
    u.SetWindowPos(hwnd, None, x, y, WIN_W, WIN_H, SWP_NOZORDER | SWP_NOACTIVATE)

    while True:
        time.sleep(1.2)
        if not u.IsWindow(hwnd):
            return
        # Chromium 在 restore / 重建非客户区时可能把样式位加回来，持续清掉
        cur = u.GetWindowLongW(hwnd, GWL_STYLE)
        if cur & (WS_MAXIMIZEBOX | WS_THICKFRAME):
            u.SetWindowLongW(hwnd, GWL_STYLE,
                             cur & ~WS_MAXIMIZEBOX & ~WS_THICKFRAME)
            u.SetWindowPos(hwnd, None, 0, 0, 0, 0,
                           SWP_NOSIZE | SWP_NOMOVE | SWP_NOZORDER
                           | SWP_NOACTIVATE | SWP_FRAMECHANGED)
        r = wintypes.RECT()
        u.GetWindowRect(hwnd, ctypes.byref(r))
        w, h = r.right - r.left, r.bottom - r.top
        if (u.IsZoomed(hwnd) or w > WIN_W + 6 or h > WIN_H + 6
                or w < WIN_W - 6 or h < WIN_H - 6):
            u.ShowWindow(hwnd, SW_RESTORE)
            u.SetWindowPos(hwnd, None, 0, 0, WIN_W, WIN_H,
                           SWP_NOMOVE | SWP_NOZORDER | SWP_NOACTIVATE)


def _fresh_profile():
    """每次启动用独立 profile 目录，避免残留实例吞掉窗口参数。

    不结束任何浏览器进程；旧目录在下次启动时尽力清理。
    """
    root = os.path.join(DATA, "browser-profile")
    os.makedirs(root, exist_ok=True)
    profile = os.path.join(root, str(int(time.time() * 1000)))
    os.makedirs(profile, exist_ok=True)

    def cleanup():
        import shutil
        for name in os.listdir(root):
            p = os.path.join(root, name)
            if p != profile and os.path.isdir(p):
                shutil.rmtree(p, ignore_errors=True)

    threading.Thread(target=cleanup, daemon=True).start()
    return profile


def open_window(url):
    candidates = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    ]
    x, y = _window_position()
    profile = _fresh_profile()
    args = [f"--app={url}", f"--window-size={WIN_W},{WIN_H}",
            f"--window-position={x},{y}", f"--user-data-dir={profile}",
            "--no-first-run", "--no-default-browser-check"]
    for p in candidates:
        if os.path.exists(p):
            proc = subprocess.Popen([p] + args)
            if os.name == "nt":
                def lock():
                    hwnd = _find_app_window(proc.pid)
                    if hwnd:
                        _lock_window(hwnd)
                threading.Thread(target=lock, daemon=True).start()
            return True
    webbrowser.open(url)
    return False


class AppServer(ThreadingHTTPServer):
    """禁用地址复用：Windows 下 SO_REUSEADDR 会静默抢绑已占用端口，关掉才能可靠顺延。"""
    allow_reuse_address = False


def bind_server():
    """从默认端口起顺延寻找可用端口，避免端口占用导致启动直接崩溃。"""
    for port in range(PORT, PORT + 12):
        try:
            return AppServer(("0.0.0.0", port), Handler), port
        except OSError:
            continue
    raise OSError(f"端口 {PORT}–{PORT + 11} 均被占用")


def main():
    global httpd
    ensure_quick()
    try:
        httpd, bound = bind_server()
    except OSError as e:
        print("=" * 52)
        print("  NetLab 启动失败")
        print("=" * 52)
        print(f"  原因：{e}")
        print("  处理：关闭占用端口的程序后重试，或稍后再启动。")
        print("  提示：探测全程只读，不修改任何网络配置。")
        print("=" * 52)
        if os.name == "nt":
            input("按回车键关闭窗口...")
        return
    info = net_info()
    print("=" * 52)
    print("  NetLab 控制台  ·  家庭网络驾驶舱")
    print("=" * 52)
    print(f"  本机 IP   : {info['ip']}")
    print(f"  默认网关  : {info['gw']}")
    print(f"  管理地址  : http://127.0.0.1:{bound}")
    print(f"  手机/iPad : http://{info['ip']}:{bound}   （需同一 WiFi）")
    if bound != PORT:
        print(f"  端口顺延  : {PORT} 被占用，已自动改用 {bound}")
    print("  模式      : 只读探测，不修改任何网络配置")
    print("  关闭方法  : 在此窗口按 Ctrl+C，或点界面左下角「退出」")
    print("=" * 52)
    threading.Thread(target=lambda: (time.sleep(0.6),
                                     open_window(f"http://127.0.0.1:{bound}")),
                     daemon=True).start()
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
