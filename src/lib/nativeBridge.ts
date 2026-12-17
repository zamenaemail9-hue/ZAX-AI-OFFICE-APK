import { createEngine } from '../../server/engine.mjs';
type Native = { configuration(): string; submit(operation: string, body: string): string; poll(id: string): string; saveText(name: string, content: string): void };
const bridge = () => (window as Window & {ZaxNative?: Native}).ZaxNative;
export const isNative = () => Boolean(bridge());
let last = ''; let engine: ReturnType<typeof createEngine> | undefined;
const nativeFetch: typeof fetch = async (input, options) => {
  const b = bridge(); if (!b) throw new Error('native_unavailable');
  const op = String(input).startsWith('https://generativelanguage.googleapis.com/') ? 'gemini' : String(input).startsWith('https://api.telegram.org/') ? 'telegram' : '';
  if (!op || typeof options?.body !== 'string') throw new Error('unsupported_native_request');
  const id = b.submit(op, options.body); if (!id) throw new Error('native_busy');
  const end = Date.now() + 55000;
  while(Date.now() < end){const result = b.poll(id); if(result){const r = JSON.parse(result); return new Response(r.body,{status:r.status,headers:{'Content-Type':'application/json'}});} await new Promise(r=>setTimeout(r,150));}
  throw new Error('native_timeout');
};
export async function nativeRequest<T>(body?: unknown): Promise<T> {
  const b = bridge(); if(!b) throw new Error('native_unavailable');
  const config = b.configuration();
  if(!engine || last !== config){const c = JSON.parse(config); engine = createEngine({key:c.configured?'native':'', model:c.model, telegramToken:c.telegram?'1:native':'', telegramChatId:c.telegram?'1':'',fetchImpl:nativeFetch});last=config;}
  return (body===undefined ? engine.health() : await engine.execute(body)) as T;
}
export function saveText(name:string, content:string, mime='text/plain'){
  const b=bridge(); if(b){b.saveText(name,content);return;}
  const url=URL.createObjectURL(new Blob([content],{type:mime}));const a=document.createElement('a');a.href=url;a.download=name;a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
