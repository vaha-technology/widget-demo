import type { BioniqQuizWidgetProps } from "../components/survey-widget";
import { parseJsonObject } from "./config-storage";
import type { PlaygroundConfig } from "./playground-options";

export type ConfigErrors = Partial<Record<keyof PlaygroundConfig, string>>;

const ID_SELECTOR = /^#[A-Za-z][\w-]*$/;

export function validateConfig(config: PlaygroundConfig): ConfigErrors {
  const errors: ConfigErrors = {};

  for (const field of ["additional_data", "extra_params"] as const) {
    const parsed = parseJsonObject(config[field]);
    if ("error" in parsed) errors[field] = parsed.error;
  }

  if (!ID_SELECTOR.test(config.selector)) {
    errors.selector = 'Must be an id selector, e.g. "#app"';
  }

  if (config.callback_url && !URL.canParse(config.callback_url)) {
    errors.callback_url = "Must be a full URL, e.g. https://bioniq.com/...";
  }

  return errors;
}

const jsonOrEmpty = (text: string) => {
  const parsed = parseJsonObject(text);
  return "data" in parsed ? parsed.data : {};
};

/**
 * Turns the playground form state into the config passed to the SDK's init().
 * Optional fields left empty are not sent, so the SDK uses its own defaults.
 */
export function buildInitConfig(config: PlaygroundConfig): BioniqQuizWidgetProps {
  const i18n = Object.fromEntries(
    Object.entries({
      distribution: config.i18n_distribution,
      secret: config.i18n_secret,
      defaultLocale: config.i18n_default_locale,
      appVersion: config.i18n_app_version,
    }).filter(([, value]) => value.trim() !== ""),
  );

  const optional = Object.fromEntries(
    Object.entries({
      distributor_id: config.distributor_id,
      callback_url: config.callback_url,
      email_to_prefill: config.email_to_prefill,
      name_to_prefill: config.name_to_prefill,
      questionnaire_theme: config.questionnaire_theme,
    }).filter(([, value]) => value.trim() !== ""),
  );

  return {
    questionnaire_key: config.questionnaire_key,
    host_context: config.host_context,
    selector: config.selector,
    country_code: config.country_code,
    locale: config.locale,
    ...optional,
    ...(config.read_local_files && {
      read_local_files: config.read_local_files === "true",
    }),
    ...(Object.keys(i18n).length > 0 && { i18n }),
    additional_data: jsonOrEmpty(config.additional_data),
    // Extra params go last, so they can also override any field above.
    ...jsonOrEmpty(config.extra_params),
  };
}
