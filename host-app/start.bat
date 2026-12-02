@echo off
chcp 65001 >nul
title Сибирский Медведь

node -v >nul 2>nul
if %errorlevel%==0 (
  echo Запуск: http://localhost:8000
  start "" cmd /c "timeout /t 1 /nobreak >nul && start http://localhost:8000"
  cd /d "%~dp0"
  node server.js
  goto :eof
)

echo Node.js не найден.
echo Установите Node.js 18+ с https://nodejs.org и запустите start.bat снова.
pause
