// Secrets are configured via Bolt's database Secrets settings (or Supabase
// dashboard > Edge Functions > Secrets). Never hardcode provider keys here.
export const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY') ?? '';
export const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
export const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY') ?? '';
