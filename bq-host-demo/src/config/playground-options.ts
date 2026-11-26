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

/** Suggestions only: host_context accepts any string. "flight" enables Conviva tracking. */
export const HOST_CONTEXTS = ["flight", "herbalife", "vanilla-demo"];

export const READ_LOCAL_FILES: Option[] = [
  { value: "", label: "Not set (SDK default)" },
  { value: "true", label: "true" },
  { value: "false", label: "false" },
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
  /** "", "true" or "false". Empty means the param is not sent. */
  read_local_files: string;
  /** Phrase OTA settings, sent as `i18n`. Empty fields use the SDK's built-in values. */
  i18n_distribution: string;
  i18n_secret: string;
  i18n_default_locale: string;
  i18n_app_version: string;
  /** JSON object, kept as text so it can be edited in a textarea. */
  additional_data: string;
  /** JSON object merged into the top level of the init config, for params not covered above. */
  extra_params: string;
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
  read_local_files: "",
  i18n_distribution: "",
  i18n_secret: "",
  i18n_default_locale: "",
  i18n_app_version: "",
  additional_data: JSON.stringify({ source: "direct-mail" }, null, 2),
  extra_params: "",
};
