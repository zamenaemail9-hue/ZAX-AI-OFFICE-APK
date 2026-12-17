import { create } from 'zustand';
import { translate } from '../lib/i18n';
import type { Language } from '../lib/types';

interface UiState {
  lang: Language;
  page: string;
  activeChat: string | null; // employee slug or 'group'
  profileEmployee: string | null; // slug of employee whose profile is open
  t: (key: string) => string;
  setLang: (lang: Language) => void;
  setPage: (page: string) => void;
  openChat: (slug: string) => void;
  openProfile: (slug: string) => void;
  closeProfile: () => void;
}

export const useUi = create<UiState>((set, get) => ({
  lang: 'uz',
  page: 'office',
  activeChat: null,
  profileEmployee: null,
  t: (key: string) => translate(get().lang, key),
  setLang: (lang) => set({ lang }),
  setPage: (page) => set({ page }),
  openChat: (slug) => set({ activeChat: slug, page: slug === 'group' ? 'group' : 'chats', profileEmployee: null }),
  openProfile: (slug) => set({ profileEmployee: slug }),
  closeProfile: () => set({ profileEmployee: null }),
}));
