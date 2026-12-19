@echo off
chcp 65001 >nul
title The Hidden Subway Game — Launcher
cd /d "%~dp0"

echo ==================================================
echo   The Hidden Subway Game — Khoi dong tu dong
echo ==================================================
echo.

docker info >nul 2>&1
if errorlevel 1 (
  echo [1/3] Dang bat Docker Desktop...
  if exist "%ProgramFiles%\Docker\Docker\Docker Desktop.exe" (
    start "" "%ProgramFiles%\Docker\Docker\Docker Desktop.exe"
  ) else (
    echo Khong tim thay Docker Desktop. Vui long mo Docker Desktop thu cong roi chay lai file nay.
    pause
    exit /b 1
  )
  :wait_docker
  timeout /t 2 /nobreak >nul
  docker info >nul 2>&1
  if errorlevel 1 goto wait_docker
)

echo [2/3] Dang khoi dong container game...
docker compose up -d
if errorlevel 1 (
  echo Khoi dong Docker that bai. Kiem tra lai Docker Desktop.
  pause
  exit /b 1
)

echo [3/3] Dang cho game san sang tai http://localhost:3000 ...
set /a tries=0
:wait_app
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:3000/api/health' -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 goto open_browser
set /a tries+=1
if %tries% GEQ 45 (
  echo Cho qua lau. Mo trinh duyet thu cong tai http://localhost:3000
  goto open_browser
)
timeout /t 1 /nobreak >nul
goto wait_app

:open_browser
echo San sang! Dang mo man hinh game...
start "" "http://localhost:3000"
exit /b 0
