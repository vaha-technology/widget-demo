export interface Option {
  value: string;
  label: string;
}

/** Markets registered for the widget. */
export const COUNTRIES: Option[] = [
  { value: "BE", label: "Belgium" },
  { value: "FR", label: "France" },
  { value: "GB", label: "United Kingdom" },
  { value: "IT", label: "Italy" },
  { value: "PL", label: "Poland" },
  { value: "RO", label: "Romania" },
  { value: "SK", label: "Slovakia" },
  { value: "ES", label: "Spain" },
  { value: "CH", label: "Switzerland" },
  { value: "US", label: "United States" },
];

/** Locales with translations in HLF Phrase. Any other value falls back to English. */
export const LOCALES: Option[] = [
  "cs-CZ",
  "de-AT",
  "de-CH",
  "de-DE",
  "en-GB",
  "en-US",
  "es-ES",
  "es-US",
  "fr-BE",
  "fr-CH",
  "fr-FR",
  "it-CH",
  "it-IT",
  "nl-BE",
  "nl-NL",
  "pl-PL",
  "pt-PT",
  "ro-RO",
  "sk-SK",
].map((code) => ({ value: code, label: code }));

export const QUESTIONNAIRES: Option[] = [
  { value: "hlf_questionnaire", label: "HLF QUIZ Legacy" },
  { value: "hlf_questionnaire_test", label: "HLF QUIZ - In Progress" },
];

export const THEMES: Option[] = [
  { value: "dark_mode", label: "Dark Mode" },
  { value: "blue_orange", label: "Blue Orange" },
];

/** Playground form state. All values are strings because they come from form fields. */
export interface PlaygroundConfig {
  questionnaire_key: string;
  questionnaire_theme: string;
  distributor_id: string;
  email_to_prefill: string;
  name_to_prefill: string;
  country_code: string;
  locale: string;
  host_context: string;
  callback_url: string;
  selector: string;
  /** JSON object, kept as text so it can be edited in a textarea. */
  additional_data: string;
}

export const DEFAULT_CONFIG: PlaygroundConfig = {
  questionnaire_key: "hlf_questionnaire_test",
  questionnaire_theme: "dark_mode",
  distributor_id: "10Y2174329",
  email_to_prefill: "igor@bioniq.com",
  name_to_prefill: "TEST01",
  country_code: "US",
  locale: "en-US",
  host_context: "flight",
  callback_url: "https://bioniq.com/products/go",
  selector: "#app",
  additional_data: JSON.stringify({ source: "direct-mail" }, null, 2),
};
