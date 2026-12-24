@echo off
chcp 65001 >nul
echo Импорт книг в «Библиотеку Мишки»...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0import-books.ps1"
echo.
pause
