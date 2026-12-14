@echo off
rem out\ inventory - what each mp4 is (read-only, deletes nothing). Double-click me.
setlocal
title Dorky Facts - Video inventory
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "scripts\out-inventory.ps1" -Duplicates
echo.
pause
