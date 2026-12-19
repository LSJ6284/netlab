@echo off
chcp 65001 >nul
cd /d "%~dp0"
title NetLab 控制台 - 本地服务

set "PY=python"
where python >nul 2>nul
if errorlevel 1 (
  where py >nul 2>nul
  if errorlevel 1 (
    echo 未找到 Python，请先安装 Python 3 并加入 PATH。
    pause >nul
    exit /b 1
  )
  set "PY=py -3"
)

%PY% netlab_server.py

echo.
echo 服务已停止，按任意键关闭窗口...
pause >nul
