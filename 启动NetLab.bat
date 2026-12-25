@echo off
chcp 936 >nul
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

set "PY="
rem 先测 PATH 中的解释器能否真正执行，排除应用商店占位符
python -c "import sys" >nul 2>nul
if not errorlevel 1 set "PY=python"
if not defined PY (
  py -3 -c "import sys" >nul 2>nul
  if not errorlevel 1 set "PY=py -3"
)
rem PATH 不可用时，扫描常见安装位置
if not defined PY (
  for /d %%D in (
    "%LOCALAPPDATA%\Programs\Python\Python*"
    "C:\Python*"
    "C:\Program Files\Python*"
    "%USERPROFILE%\.workbuddy\binaries\python\versions\*"
  ) do (
    if exist "%%~D\python.exe" call :try "%%~D\python.exe"
  )
)
if not defined PY (
  echo [启动失败] 未找到可用的 Python 3
  echo 若系统装有 Windows 应用商店的 python 占位符，也会触发此提示。
  echo 1. 安装 Python 3.8 及以上：https://www.python.org/downloads/
  echo    安装时务必勾选 "Add Python to PATH"
  echo 2. 或在「设置 → 应用 → 应用执行别名」中关闭 python.exe 别名
  echo 3. 装好后重新双击本文件
  echo.
  echo 只想先看看界面？可直接双击 NETLAB-演示版.html，无需 Python。
  echo.
  pause
  exit /b 1
)

echo 使用解释器：%PY%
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
exit /b 0

:try
if defined PY exit /b
"%~1" -c "import sys" >nul 2>nul
if not errorlevel 1 set "PY=%~1"
exit /b 0
