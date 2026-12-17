import { useRef, useState } from 'react';
import { Check, Cloud, Globe, Shield, Upload } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUi } from '../store/uiStore';
import { Panel, SectionHeader } from './ui';
import { hasSupabase } from '../lib/supabaseClient';
import type { Language } from '../lib/types';

export function SettingsPage() {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const aiLive = useStore((s) => s.aiLive);
  const aiChecking = useStore((s) => s.aiChecking);
  const aiError = useStore((s) => s.aiError);
  const checkAi = useStore((s) => s.checkAi);
  const lang = useUi((s) => s.lang);
  const t = useUi((s) => s.t);
  const [ceoName, setCeoName] = useState(settings.ceo_name);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const langs: { id: Language; label: string; native: string }[] = [
    { id: 'uz', label: 'UZ', native: 'O‘zbekcha' },
    { id: 'en', label: 'EN', native: 'English' },
    { id: 'ru', label: 'RU', native: 'Русский' },
  ];

  return (
    <div>
      <SectionHeader title={t('set.title')} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel className="p-5">
          <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
            <Globe size={16} className="text-neon-bright" />
            {t('set.language')}
          </h3>
          <div className="flex gap-2">
            {langs.map((l) => (
              <button
                key={l.id}
                onClick={() => void updateSettings({ language: l.id })}
                className={`flex-1 px-3 py-3 rounded-xl text-sm font-semibold border transition-colors ${settings.language === l.id ? 'bg-neon/15 border-neon/50 text-white shadow-neon-sm' : 'bg-night-700/40 border-neon/15 text-slate-400 hover:text-white'}`}
              >
                <span className="block">{l.native}</span>
                <span className="block text-[10px] font-medium text-slate-500">{l.label}</span>
              </button>
            ))}
          </div>
        </Panel>

        <Panel className="p-5">
          <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
            <Shield size={16} className="text-neon-bright" />
            {t('set.ceoProfile')}
          </h3>
          <div className="space-y-3">
            <div>
              <label className="label">{t('set.ceoName')}</label>
              <div className="flex gap-2">
                <input className="input flex-1" value={ceoName} onChange={(e) => setCeoName(e.target.value)} />
                <button
                  className="btn-primary"
                  onClick={async () => {
                    await updateSettings({ ceo_name: ceoName.trim() || 'CEO' });
                    setSaved(true);
                    window.setTimeout(() => setSaved(false), 2000);
                  }}
                >
                  {saved ? <Check size={15} /> : t('common.save')}
                </button>
              </div>
            </div>
            <div>
              <label className="label">{t('set.ceoPhoto')}</label>
              <div className="flex items-center gap-2">
                <button className="btn-ghost" onClick={() => fileRef.current?.click()}>
                  <Upload size={14} />
                  {t('set.ceoPhotoHint')}
                </button>
                {settings.ceo_photo_url && (
                  <button className="btn-danger" onClick={() => void updateSettings({ ceo_photo_url: null })}>
                    {t('set.removePhoto')}
                  </button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => void updateSettings({ ceo_photo_url: String(reader.result) });
                  reader.readAsDataURL(file);
                }}
              />
              <p className="text-[10px] text-slate-500 mt-1.5">{t('set.ceoPhotoHint')}</p>
            </div>
          </div>
        </Panel>

        <Panel className="p-5">
          <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
            <Cloud size={16} className="text-neon-bright" />
            {t('set.demoMode')}
          </h3>
          <div className="flex items-center gap-3">
            <span className={`badge px-3 py-1.5 ${aiChecking ? 'bg-night-700 border-slate-500/40 text-slate-300' : aiLive ? 'bg-emerald-500/10 border-emerald-400/40 text-emerald-300' : 'bg-amber-500/10 border-amber-400/40 text-amber-300'}`}>
              {aiChecking ? '...' : aiLive ? 'LIVE AI' : 'DEMO MODE'}
            </span>
            <p className="text-xs text-slate-400">
              {aiLive
                ? lang === 'ru'
                  ? 'Реальная AI-модель подключена — сотрудники отвечают по-настоящему.'
                  : lang === 'en'
                    ? 'A real AI model is connected — employees generate genuine responses.'
                    : 'Haqiqiy AI model ulangan — xodimlar haqiqiy javob beradi.'
                : t('set.demoModeHint')}
            </p>
          </div>
          <button className="btn-ghost mt-3 !text-xs" onClick={() => void checkAi(true)} disabled={aiChecking}>
            {lang === 'ru' ? 'Проверить подключение' : lang === 'en' ? 'Test connection' : 'Ulanishni tekshirish'}
          </button>
          {aiError && <p className="mt-2 text-xs text-red-300">{aiError}</p>}
          <div className="mt-4 text-xs text-slate-400 space-y-1.5">
            <div className="flex justify-between border-b border-neon/10 pb-1.5">
              <span>Cloud storage</span>
              <span className={hasSupabase ? 'text-emerald-300' : 'text-slate-500'}>{hasSupabase ? 'Connected' : 'Local'}</span>
            </div>
            <div className="flex justify-between border-b border-neon/10 pb-1.5">
              <span>Real AI model</span>
              <span className="text-slate-500">{aiLive ? 'Gemini (verified)' : 'Not verified'}</span>
            </div>
            <div className="flex justify-between border-b border-neon/10 pb-1.5">
              <span>Telegram bot</span>
              <span className="text-slate-500">AUTO WORK V2</span>
            </div>
            <div className="flex justify-between">
              <span>File uploads</span>
              <span className="text-emerald-300">Local (photo)</span>
            </div>
          </div>
        </Panel>

        <Panel className="p-5">
          <h3 className="font-display font-semibold text-white mb-3">{t('set.about')}</h3>
          <p className="text-xs text-slate-400 leading-relaxed">{t('set.aboutText')}</p>
          <div className="mt-4 text-[11px] text-slate-500 space-y-1">
            <div>ZAX AI OFFICE · v2.0</div>
            <div>1 CEO + 10 AI Employees</div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
