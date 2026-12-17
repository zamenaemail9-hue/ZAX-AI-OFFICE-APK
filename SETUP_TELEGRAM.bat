@echo off
cd /d "%~dp0"
if not exist .env.local copy .env.example .env.local >nul
findstr /b /c:"TELEGRAM_BOT_TOKEN=" .env.local >nul || echo TELEGRAM_BOT_TOKEN=>>.env.local
findstr /b /c:"TELEGRAM_CHAT_ID=" .env.local >nul || echo TELEGRAM_CHAT_ID=>>.env.local
echo Fill TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID, save and restart START_ZAX.bat.
echo Never share this file.
start /wait notepad.exe .env.local
pause
