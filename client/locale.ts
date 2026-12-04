import type { Language } from "../shared/contracts.ts";
import en from "./locales/en.json";
import zh from "./locales/zh-CN.json";
import de from "./locales/de.json";
import ja from "./locales/ja.json";
import hi from "./locales/hi.json";
import fr from "./locales/fr.json";
import ru from "./locales/ru.json";
import it from "./locales/it.json";
import br from "./locales/pt-BR.json";
import es from "./locales/es.json";
import ko from "./locales/ko.json";
import id from "./locales/id.json";
import tw from "./locales/zh-TW.json";
import ar from "./locales/ar.json";
import bn from "./locales/bn.json";
import ur from "./locales/ur.json";
import pt from "./locales/pt-PT.json";

const dictionaries: Record<Language, Record<string, string>> = {
  en, "zh-CN": zh, de, ja, hi, fr, ru, it, "pt-BR": br, es, ko, id, "zh-TW": tw, ar, bn, ur, "pt-PT": pt,
};
const fallback: Record<string, string> = en;
export const languageName = (code: Language) => dictionaries[code]["language-name"] || code;
export const localeStrings = (code: Language) => ({ ...fallback, ...dictionaries[code] });

export function createLocale(language: Language) {
  const dictionary = dictionaries[language];
  const integers = new Intl.NumberFormat(language);
  const compact = new Intl.NumberFormat(language, { notation: "compact", maximumFractionDigits: 2 });
  const decimal = new Intl.NumberFormat(language, { maximumFractionDigits: 2 });
  const percent = new Intl.NumberFormat(language, { style: "percent", maximumFractionDigits: 1 });
  return {
    language,
    t: (key: string, ...args: (string | number)[]) => (dictionary[key] ?? fallback[key] ?? key).replace(/\{(\d+)\}/g, (_, index: string) => String(args[Number(index)] ?? "")),
    count: (value: number) => (value >= 10000 ? compact : integers).format(value),
    number: (value: number) => decimal.format(value),
    percent: (value: number) => percent.format(value),
    clock: (value: number, timeZone?: string) => new Intl.DateTimeFormat(language, { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(value),
    day: (value: string) => new Intl.DateTimeFormat(language, { timeZone: "UTC", year: "numeric", month: "short", day: "numeric" }).format(Date.parse(`${value}T00:00:00Z`)),
  };
}

export type Locale = ReturnType<typeof createLocale>;
