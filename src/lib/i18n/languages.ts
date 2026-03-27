export const SUPPORTED_UI_LANGUAGES = [
  { code: 'de', label: 'Deutsch' },
  { code: 'en', label: 'English' },
  { code: 'pl', label: 'Polski' },
  { code: 'cs', label: 'Čeština' },
  { code: 'fr', label: 'Français' },
  { code: 'es', label: 'Español' },
] as const;

export type SupportedLanguageCode = (typeof SUPPORTED_UI_LANGUAGES)[number]['code'];
