export type LangIndex = 0 | 1 | 2;

export type LocaleCode = "fa-AF" | "ps" | "en";

export type TextDirection = "rtl" | "ltr";

export interface TriText {
  fa: string;
  ps: string;
  en: string;
}

export const LOCALE_META: Record<
  LangIndex,
  {
    code: LocaleCode;
    numberLocale: string;
    dir: TextDirection;
    label: string;
    shortLabel: string;
  }
> = {
  0: {
    code: "fa-AF",
    numberLocale: "fa-AF",
    dir: "rtl",
    label: "دری",
    shortLabel: "دری",
  },
  1: {
    code: "ps",
    numberLocale: "ps-AF",
    dir: "rtl",
    label: "پښتو",
    shortLabel: "پښتو",
  },
  2: {
    code: "en",
    numberLocale: "en-US",
    dir: "ltr",
    label: "English",
    shortLabel: "EN",
  },
};

/**
 * Resolves a pipe-delimited string ("fa|ps|en") or TriText object for the active language.
 */
export function pickText(text: string | TriText, lang: LangIndex): string {
  if (typeof text === "string") {
    const parts = text.split("|");
    return parts[lang] || parts[0] || "";
  }
  return lang === 0 ? text.fa : lang === 1 ? text.ps : text.en;
}
