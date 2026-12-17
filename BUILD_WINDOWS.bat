@echo off
cd /d "%~dp0"
call npm ci --no-audit --no-fund || goto fail
call npm run typecheck || goto fail
call npm run build || goto fail
node scripts\prepare-build.mjs windows || goto fail
call npm install --prefix desktop --no-audit --no-fund || goto fail
call npm --prefix desktop run dist || goto fail
explorer "%~dp0desktop\release"
echo Done. Find ZAX_AI_OFFICE_Setup in desktop\release.
pause
exit /b 0
:fail
echo Build failed. Send the error screenshot (no API keys).
pause
exit /b 1
