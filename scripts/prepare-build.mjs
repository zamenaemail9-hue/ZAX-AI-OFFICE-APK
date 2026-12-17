import { cpSync,mkdirSync,rmSync,readFileSync,writeFileSync } from 'node:fs';
const target=process.argv[2];
if(target==='android') { const p='android/app/src/main/assets';rmSync(p,{recursive:true,force:true});mkdirSync(p,{recursive:true});cpSync('dist',p,{recursive:true}); const html=p+'/index.html';writeFileSync(html,readFileSync(html,'utf8').replace('<head>',`<head>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; object-src 'none'; frame-src 'none'; base-uri 'none'">`)); }
else if(target==='windows') {for(const p of ['desktop/web','desktop/server'])rmSync(p,{recursive:true,force:true});cpSync('dist','desktop/web',{recursive:true});mkdirSync('desktop/server',{recursive:true});for(const f of ['api.mjs','engine.mjs'])cpSync('server/'+f,'desktop/server/'+f);cpSync('.env.example','desktop/env.example');}
else throw Error('Specify android or windows');
