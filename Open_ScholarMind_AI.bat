@echo off
title ScholarMind AI - Academic OS
cd /d "%~dp0"

echo ========================================================
echo   SCHOLARMIND AI - Academic Operating System
echo ========================================================
echo.

if not exist "node_modules\" (
    echo [1/2] Installing dependencies ^(first-time setup^)...
    call npm install
) else (
    echo [1/2] Dependencies already installed.
)

echo [2/2] Starting ScholarMind AI Server...
start "" /min cmd /c "npm run dev"

echo Waiting for server to start...
timeout /t 4 /nobreak >nul

echo Opening ScholarMind AI in your browser...
start "" "http://localhost:3000"

echo.
echo ScholarMind AI is now running at http://localhost:3000
echo Keep this window or the minimized server window open while using the app.
pause
