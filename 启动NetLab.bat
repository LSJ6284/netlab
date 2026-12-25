@echo off
chcp 65001 >nul
cd /d "%~dp0"
title NetLab 控制台 - 本地服务

if not exist "netlab_server.py" (
  echo [启动失败] 当前目录找不到 netlab_server.py
  echo 请把整个 NetLab 文件夹一起复制，不要只复制单个文件。
  echo.
  pause
  exit /b 1
)
if not exist "web\index.html" (
  echo [启动失败] 当前目录找不到 web\index.html
  echo 请把整个 NetLab 文件夹一起复制，保持 web 子目录完整。
  echo.
  pause
  exit /b 1
)

set "PY=python"
where python >nul 2>nul
if errorlevel 1 (
  where py >nul 2>nul
  if errorlevel 1 (
    echo [启动失败] 未找到 Python 3
    echo 正式版需要 Python 3，仅用标准库，无需安装任何第三方包。
    echo 1. 打开 https://www.python.org/downloads/
    echo 2. 安装时务必勾选 "Add Python to PATH"
    echo 3. 装好后重新双击本文件
    echo.
    echo 只想先看看界面？可直接双击 NETLAB-演示版.html，无需 Python。
    echo.
    pause
    exit /b 1
  )
  set "PY=py -3"
)

%PY% netlab_server.py
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" (
  echo.
  echo [启动失败] Python 退出码：%RC%
  echo 常见原因：Python 版本过低、端口全被占用，或文件不完整。
  echo 建议：确认 Python 为 3.8 及以上，并重新解压完整的项目文件夹。
)
echo.
echo 服务已停止，按任意键关闭窗口...
pause >nul
