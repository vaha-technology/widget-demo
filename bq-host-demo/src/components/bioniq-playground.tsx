import {
  useId,
  useState,
  type ChangeEvent,
  type ReactNode,
  type SelectHTMLAttributes,
  type SubmitEvent,
} from "react";
import { BioniqQuizWidget } from "./survey-widget";
import {
  loadConfig,
  parseAdditionalData,
  saveConfig,
} from "../config/config-storage";
import {
  COUNTRIES,
  LOCALES,
  QUESTIONNAIRES,
  THEMES,
  type Option,
  type PlaygroundConfig,
} from "../config/playground-options";
import "./bioniq-playground.css";

type FieldName = keyof PlaygroundConfig;
type FieldElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export const BioniqPlayground = () => {
  // The SDK initialises once per page load, so the widget always renders the
  // config that was saved when the page loaded. The form edits a draft, and
  // "Apply" saves it and reloads the page.
  const [appliedConfig] = useState(loadConfig);
  const [draft, setDraft] = useState<PlaygroundConfig>(appliedConfig);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const additionalData = parseAdditionalData(draft.additional_data);
  const additionalDataError = "error" in additionalData ? additionalData.error : null;

  const applied = parseAdditionalData(appliedConfig.additional_data);
  const appliedAdditionalData = "data" in applied ? applied.data : {};

  const handleChange = (e: ChangeEvent<FieldElement>) => {
    const { name, value } = e.target;
    setDraft((prev) => ({ ...prev, [name as FieldName]: value }));
  };

  const handleApply = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (additionalDataError) return;
    saveConfig(draft);
    window.location.reload();
  };

  const fieldProps = (name: FieldName) => ({
    name,
    value: draft[name],
    onChange: handleChange,
    className: "pg-input",
  });

  return (
    <div className="pg-layout">
      <aside className="pg-sidebar">
        <h2 className="pg-title">Control Panel</h2>
        <p className="pg-hint">
          Change the locale to see the localized version. Content is served
          from HLF Phrase.
        </p>

        <form onSubmit={handleApply} className="pg-form">
          <div className="pg-grid">
            <Field label="Country">
              {(id) => (
                <Select id={id} options={COUNTRIES} {...fieldProps("country_code")} />
              )}
            </Field>
            <Field label="Locale">
              {(id) => <Select id={id} options={LOCALES} {...fieldProps("locale")} />}
            </Field>
          </div>

          <button
            type="button"
            className="pg-toggle"
            aria-expanded={showAdvanced}
            onClick={() => setShowAdvanced((v) => !v)}
          >
            {showAdvanced ? "▼ Hide Advanced Settings" : "▶ Show Advanced Settings"}
          </button>

          {showAdvanced && (
            <div className="pg-advanced">
              <Field label="Choose Survey">
                {(id) => (
                  <Select
                    id={id}
                    options={QUESTIONNAIRES}
                    {...fieldProps("questionnaire_key")}
                  />
                )}
              </Field>
              <Field label="UI Theme">
                {(id) => (
                  <Select id={id} options={THEMES} {...fieldProps("questionnaire_theme")} />
                )}
              </Field>
              <Field label="Redirection URL">
                {(id) => <input id={id} type="url" {...fieldProps("callback_url")} />}
              </Field>
              <Field label="Lead Prefill (Name)">
                {(id) => <input id={id} {...fieldProps("name_to_prefill")} />}
              </Field>
              <Field label="Lead Prefill (Email)">
                {(id) => <input id={id} type="email" {...fieldProps("email_to_prefill")} />}
              </Field>
              <Field label="Additional Data (JSON)" error={additionalDataError}>
                {(id) => (
                  <textarea
                    id={id}
                    spellCheck={false}
                    aria-invalid={!!additionalDataError}
                    {...fieldProps("additional_data")}
                    className="pg-input pg-textarea"
                  />
                )}
              </Field>
            </div>
          )}

          <button
            type="submit"
            className="pg-apply"
            disabled={!!additionalDataError}
          >
            Apply new settings
          </button>
        </form>
      </aside>

      <main className="pg-main">
        <div className="pg-canvas">
          <BioniqQuizWidget
            {...appliedConfig}
            additional_data={appliedAdditionalData}
          />
        </div>
      </main>
    </div>
  );
};

interface FieldProps {
  label: string;
  error?: string | null;
  children: (id: string) => ReactNode;
}

function Field({ label, error, children }: FieldProps) {
  const id = useId();
  return (
    <div className="pg-field">
      <label htmlFor={id} className="pg-label">
        {label}
      </label>
      {children(id)}
      {error && <span className="pg-error">{error}</span>}
    </div>
  );
}

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> {
  options: Option[];
}

function Select({ options, ...rest }: SelectProps) {
  return (
    <select {...rest}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
