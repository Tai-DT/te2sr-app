import type { LanguageCode } from './languages';
import viDict from './locales/vi.json';

export type { LanguageCode, LanguageOption } from './languages';
export { LANGUAGES } from './languages';

export const DEFAULT_DICTIONARY: Record<string, string> = viDict;

const cache = new Map<LanguageCode, Record<string, string>>([['vi', viDict]]);

/** Tải động từ điển theo ngôn ngữ, chỉ tải đúng file khách đang dùng. */
export async function loadDictionary(lang: LanguageCode): Promise<Record<string, string>> {
  const cached = cache.get(lang);
  if (cached) return cached;

  let loaded: Record<string, string>;
  switch (lang) {
    case 'en':
      loaded = (await import('./locales/en.json')).default;
      break;
    case 'ja':
      loaded = (await import('./locales/ja.json')).default;
      break;
    case 'ko':
      loaded = (await import('./locales/ko.json')).default;
      break;
    case 'fr':
      loaded = (await import('./locales/fr.json')).default;
      break;
    case 'de':
      loaded = (await import('./locales/de.json')).default;
      break;
    case 'es':
      loaded = (await import('./locales/es.json')).default;
      break;
    case 'zh':
      loaded = (await import('./locales/zh.json')).default;
      break;
    default:
      loaded = viDict;
  }

  cache.set(lang, loaded);
  return loaded;
}

export function translateFrom(dict: Record<string, string>, key: string): string {
  return dict[key] || DEFAULT_DICTIONARY[key] || key;
}
