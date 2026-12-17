@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js LTS from https://nodejs.org/ first.
  pause
  exit /b 1
)
node -e "if(Number(process.versions.node.split('.')[0]) < 22) process.exit(1)"
if errorlevel 1 (
  echo Node.js 22 or newer is required.
  pause
  exit /b 1
)
if not exist .env.local (
  copy .env.example .env.local >nul
  echo Paste your Gemini API key after GEMINI_API_KEY= and save the file.
  start /wait notepad.exe .env.local
)
if not exist node_modules\vite\bin\vite.js (
  call npm ci --no-audit --no-fund
  if errorlevel 1 (
    echo Package installation failed. Check the internet connection.
    pause
    exit /b 1
  )
)
echo Open http://127.0.0.1:5173 after Vite is ready.
call npm run dev
pause
