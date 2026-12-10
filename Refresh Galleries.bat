@echo off
REM Rebuilds gallery-manifest.js from the current images in images\components\<sector>\.
REM Use this after adding or removing photos, then refresh the browser.
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-galleries.ps1"
echo.
echo Done. Open index.html (or refresh the live site) to see the photos.
pause
