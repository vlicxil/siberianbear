@echo off
chcp 65001 >nul
title Сибирский Медведь

python -c "import fastapi, uvicorn" >nul 2>nul
if %errorlevel%==0 (
  echo Запуск с FastAPI: http://localhost:8000
  start "" cmd /c "timeout /t 1 /nobreak >nul && start http://localhost:8000"
  cd /d "%~dp0backend"
  python -m uvicorn main:app --reload --port 8000
  goto :eof
)

node -v >nul 2>nul
if %errorlevel%==0 (
  echo Запуск локального сервера: http://localhost:8000
  start "" cmd /c "timeout /t 1 /nobreak >nul && start http://localhost:8000"
  cd /d "%~dp0"
  node server.js
  goto :eof
)

echo Запуск без сервера (LocalStorage)
start "" "%~dp0frontend\index.html"
