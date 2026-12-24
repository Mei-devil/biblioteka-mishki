@echo off
chcp 65001 >nul
echo Запуск «Уютной библиотеки Мишки»...
echo Откройте в браузере: http://localhost:8090
start "" "http://localhost:8090"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8090
pause
