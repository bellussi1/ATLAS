import messages from './ui-messages.json' with { type: 'json' };

export type UiLocale = 'pt-BR' | 'en';

export const DEFAULT_LOCALE: UiLocale = 'pt-BR';

export function normalizeLocale(value: string | null | undefined): UiLocale | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === 'pt-br' || normalized === 'pt') return 'pt-BR';
  if (normalized === 'en' || normalized.startsWith('en-')) return 'en';
  return null;
}

type UiMessage = [portuguese: string, english: string];
interface CatalogueBranch {
  readonly [segment: string]: CatalogueBranch | string[];
}

type CatalogueKeys<T> = {
  [K in keyof T & string]: T[K] extends string[] ? K : `${K}.${CatalogueKeys<T[K]>}`;
}[keyof T & string];

export type UiTranslationKey = CatalogueKeys<typeof messages>;
type UiCatalogue = Readonly<
  Record<UiTranslationKey, readonly [portuguese: string, english?: string]>
>;

function flattenMessages(branch: CatalogueBranch, prefix = ''): [string, UiMessage][] {
  return Object.entries(branch).flatMap(([segment, value]) => {
    const key = prefix + segment;
    if (!Array.isArray(value)) return flattenMessages(value, key + '.');
    if (value.length !== 2) throw new Error('Expected Portuguese and English messages for ' + key);
    return [[key, value as UiMessage]];
  });
}

export const uiCatalogue = Object.fromEntries(flattenMessages(messages)) as Readonly<
  Record<UiTranslationKey, UiMessage>
>;

export function translateUi(
  locale: UiLocale,
  key: UiTranslationKey,
  params?: Record<string, string | number>,
  catalogue: UiCatalogue = uiCatalogue,
): string {
  const [portuguese, english] = catalogue[key];
  const template = locale === 'en' ? (english ?? portuguese) : portuguese;
  if (!params) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, token: string) =>
    token in params ? String(params[token]) : `{{${token}}}`,
  );
}
