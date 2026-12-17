import { createServer } from 'node:http';
import { createEngine } from './engine.mjs';
export { roles } from './engine.mjs';
const fail = (code, status = 400) => Object.assign(new Error(code), { status });
export function createApi(options = {}) {
  const engine = createEngine(options);
  return createServer(async (req,res) => {
    const send = (status,body) => {res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(body));};
    const origin = req.headers.origin;
    if (origin && !['http://localhost:5173','http://127.0.0.1:5173'].includes(origin)) return send(403,{error:'origin_denied'});
    if (req.url !== '/api/ai-chat') return send(404,{error:'not_found'});
    if (req.method === 'GET') return send(200,engine.health());
    if (req.method !== 'POST') return send(405,{error:'method_not_allowed'});
    if (!String(req.headers['content-type']).startsWith('application/json')) return send(415,{error:'json_required'});
    try {
      let body = ''; for await (const chunk of req) {body += chunk.toString(); if (body.length > 200000) throw fail('request_too_large',413);}
      let p; try {p=JSON.parse(body);} catch {throw fail('invalid_json');}
      return send(200,await engine.execute(p));
    } catch (e) {return send(e.status || 500,{error:e.status ? e.message : 'server_error'});}
  });
}
