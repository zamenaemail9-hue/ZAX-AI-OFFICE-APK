export function createEngine(options?: { key?: string; model?: string; fetchImpl?: typeof fetch; limit?: number; telegramToken?: string; telegramChatId?: string }): { health: () => unknown; execute: (p: unknown) => Promise<unknown> };
export const roles: Record<string,string>;
