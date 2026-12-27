import { LOCALE_META, type LangIndex } from "./types";

export function formatNum(value: number, lang: LangIndex): string {
  return new Intl.NumberFormat(LOCALE_META[lang].numberLocale, {
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatAFN(value: number, lang: LangIndex): string {
  return `${formatNum(value, lang)} AFN`;
}

export function formatUSDFromCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  return `${sign}$${(Math.abs(cents) / 100).toFixed(2)}`;
}

export function afnToUsdCents(afn: number, effectiveRate = 63.5): number {
  const denom = Math.round(effectiveRate * 100);
  return Math.floor((Math.round(afn * 100) * 100 + Math.floor(denom / 2)) / denom);
}

export function formatUsdFromAFN(afn: number): string {
  return formatUSDFromCents(afnToUsdCents(afn));
}
