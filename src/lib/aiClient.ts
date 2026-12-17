import { isNative, nativeRequest } from './nativeBridge';
export interface ChatTurn { role: 'user' | 'assistant'; content: string }
export interface AiPlan { projectName: string; assignments: { slug: string; taskTitle: string }[] }
export interface AiManagerResult { reply: string; provider: string }
const URL = '/api/ai-chat';
async function request<T>(body?: unknown): Promise<T> {
  if (isNative()) return nativeRequest<T>(body);
  let res: Response;
  try { res = await fetch(URL, body === undefined ? {} : {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)}); }
  catch { throw new Error('no_backend: npm run dev'); }
  const parsed = await res.json().catch(() => null);
  if (!res.ok || !parsed) throw new Error(parsed?.error || `no_backend (${res.status})`);
  return parsed as T;
}
export async function aiAvailable(test = false): Promise<{ok: boolean; provider: string | null}> {
  if (test) return request({mode:'test'});
  try {return await request();} catch {return {ok:false,provider:null};}
}
export async function aiChat(args: {employeeSlug:string; employeeName:string;employeeRole:string;language:'uz'|'en'|'ru';history:ChatTurn[];context?:string}): Promise<string> {
  const result = await request<AiManagerResult>({mode:'chat',...args});
  if (typeof result.reply !== 'string') throw new Error('bad_response');
  return result.reply;
}
export async function aiManagerChat(args: {language:'uz'|'en'|'ru';history:ChatTurn[];context?:string}): Promise<AiManagerResult> {
  return request({mode:'manager',...args});
}
export async function aiPlan(args: {instruction:string;language:'uz'|'en'|'ru'}): Promise<AiPlan> {return request({mode:'plan',...args});}

export async function telegramStatus(): Promise<boolean> { return Boolean((await request<{telegramConfigured?:boolean}>()).telegramConfigured); }
export async function sendTelegramReport(text:string): Promise<void> { await request({mode:'notify',text}); }
