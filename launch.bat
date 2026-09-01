@echo off
echo ========================================================
echo SCHOLARMIND AI - Academic OS Launcher
echo ========================================================
echo.
echo [1] Installing Dependencies...
call npm install
echo.
echo [2] Starting Development Server...
echo The app will be available at http://localhost:3000
echo.
start http://localhost:3000
npm run dev
pause
