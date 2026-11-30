import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import en, { Dictionary } from './en';
import kk from './kk';
import ru from './ru';

export type Lang = 'kk' | 'ru' | 'en';
export const LANGS: { code: Lang; label: string }[] = [
  { code: 'kk', label: 'Қазақша' },
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
];

const dictionaries: Record<Lang, Dictionary> = { en, ru, kk };
const STORAGE_KEY = 'roomfit.lang';

type Params = Record<string, string | number | undefined | null>;

interface I18n {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** t('match.why'), t('auth.codeSentTo', { email }). Falls back to English, then to the key. */
  t: (key: string, params?: Params) => string;
}

const Ctx = createContext<I18n | null>(null);

function lookup(dict: unknown, key: string): string | undefined {
  let node: unknown = dict;
  for (const part of key.split('.')) {
    if (node && typeof node === 'object' && part in (node as object)) {
      node = (node as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof node === 'string' ? node : undefined;
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ru');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      if (v === 'kk' || v === 'ru' || v === 'en') setLangState(v);
    });
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    AsyncStorage.setItem(STORAGE_KEY, l);
  }, []);

  const t = useCallback(
    (key: string, params?: Params) => {
      const raw = lookup(dictionaries[lang], key) ?? lookup(en, key) ?? key;
      if (!params) return raw;
      return raw.replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? ''));
    },
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}

/** Translates an API error into a user-facing message. */
export function errorText(t: I18n['t'], e: unknown): string {
  const code = (e as { code?: string })?.code;
  if (code) {
    const msg = t(`errors.${code}`);
    if (msg !== `errors.${code}`) return msg;
  }
  return (e as Error)?.message || t('common.error');
}
