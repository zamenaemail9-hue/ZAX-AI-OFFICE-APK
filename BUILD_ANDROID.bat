@echo off
cd /d "%~dp0"
where java >nul 2>&1 || goto missing
where gradle >nul 2>&1 || goto missing
call npm ci --no-audit --no-fund || goto fail
call npm run typecheck || goto fail
call npm run build -- --base ./ || goto fail
node scripts\prepare-build.mjs android || goto fail
call gradle -p android :app:assembleDebug --no-daemon || goto fail
copy /y android\app\build\outputs\apk\debug\app-debug.apk ZAX_AI_OFFICE.apk >nul || goto fail
echo Done: ZAX_AI_OFFICE.apk
explorer "%~dp0"
pause
exit /b 0
:missing
echo JDK 17 and Gradle 8.9 are required. Install Android SDK 35 as well.
echo Alternatively use the GitHub Actions workflow in this project.
pause
exit /b 1
:fail
echo Build failed. Send the error screenshot (no API keys).
pause
exit /b 1
