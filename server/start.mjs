import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createApi } from './api.mjs';
if (existsSync('.env.local')) process.loadEnvFile('.env.local');
const server = createApi({ key: process.env.GEMINI_API_KEY || '', model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite', telegramToken: process.env.TELEGRAM_BOT_TOKEN || '', telegramChatId: process.env.TELEGRAM_CHAT_ID || '' });
server.on('error', e => { console.error('Backend:', e.code); process.exit(1); });
server.listen(5174,'127.0.0.1', () => {
  console.log('ZAX backend: 127.0.0.1:5174');
  const child = spawn(process.execPath,[fileURLToPath(new URL('../node_modules/vite/bin/vite.js',import.meta.url)),'--host','127.0.0.1','--port','5173','--strictPort'],{stdio:'inherit'});
  child.on('error',()=> {console.error('Vite not installed. Run npm ci.');server.close();process.exitCode=1;});
  child.on('exit',code=>{server.close();process.exitCode=code ?? 0;});
  for(const signal of ['SIGINT','SIGTERM']) process.once(signal,()=>{child.kill();server.close();});
});
