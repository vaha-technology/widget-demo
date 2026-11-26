import {
  useId,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type SubmitEvent,
} from "react";
import { BioniqQuizWidget } from "./survey-widget";
import { clearConfig, loadConfig, saveConfig } from "../config/config-storage";
import { buildInitConfig, validateConfig } from "../config/build-init-config";
import {
  COUNTRIES,
  HOST_CONTEXTS,
  LOCALES,
  QUESTIONNAIRES,
  READ_LOCAL_FILES,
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
  const [initConfig] = useState(() => buildInitConfig(appliedConfig));
  const [draft, setDraft] = useState<PlaygroundConfig>(appliedConfig);
  const hostContextListId = useId();

  const errors = validateConfig(draft);
  const hasErrors = Object.keys(errors).length > 0;
  const draftPayload = hasErrors ? null : buildInitConfig(draft);

  const handleChange = (e: ChangeEvent<FieldElement>) => {
    const { name, value } = e.target;
    setDraft((prev) => ({ ...prev, [name as FieldName]: value }));
  };

  const handleApply = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (hasErrors) return;
    saveConfig(draft);
    window.location.reload();
  };

  const handleReset = () => {
    clearConfig();
    window.location.reload();
  };

  // Shared props for every form control bound to a config field.
  const bind = (name: FieldName) => ({
    name,
    value: draft[name],
    onChange: handleChange,
    className: "pg-input",
    "aria-invalid": !!errors[name],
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
              {(id) => <Select id={id} options={COUNTRIES} {...bind("country_code")} />}
            </Field>
            <Field label="Locale">
              {(id) => <Select id={id} options={LOCALES} {...bind("locale")} />}
            </Field>
          </div>

          <Section title="Survey">
            <Field
              label="Questionnaire key"
              hint='The current SDK build always loads "hlf_survey", whatever is chosen here.'
            >
              {(id) => <Select id={id} options={QUESTIONNAIRES} {...bind("questionnaire_key")} />}
            </Field>
            <Field label="UI Theme" hint="Not read by the current SDK build.">
              {(id) => <Select id={id} options={THEMES} {...bind("questionnaire_theme")} />}
            </Field>
          </Section>

          <Section title="Host">
            <Field
              label="Host context"
              hint='"flight" turns on Conviva tracking (and a disclaimer for FR).'
            >
              {(id) => (
                <>
                  <Input id={id} list={hostContextListId} {...bind("host_context")} />
                  <datalist id={hostContextListId}>
                    {HOST_CONTEXTS.map((v) => (
                      <option key={v} value={v} />
                    ))}
                  </datalist>
                </>
              )}
            </Field>
            <Field label="Distributor ID" hint="Sent as the lead's sponsor ID.">
              {(id) => <Input id={id} {...bind("distributor_id")} />}
            </Field>
            <Field label="Redirection URL" error={errors.callback_url}>
              {(id) => <Input id={id} type="url" {...bind("callback_url")} />}
            </Field>
            <Field label="Mount selector" error={errors.selector}>
              {(id) => <Input id={id} {...bind("selector")} />}
            </Field>
          </Section>

          <Section title="Lead prefill">
            <Field label="Name">
              {(id) => <Input id={id} {...bind("name_to_prefill")} />}
            </Field>
            <Field label="Email">
              {(id) => <Input id={id} type="email" {...bind("email_to_prefill")} />}
            </Field>
          </Section>

          <Section title="Translations (Phrase)">
            <p className="pg-section-hint">
              Sent as <code>i18n</code>. Leave a field empty to use the SDK's
              built-in value.
            </p>
            <Field label="Distribution">
              {(id) => <Input id={id} {...bind("i18n_distribution")} />}
            </Field>
            <Field label="Environment secret">
              {(id) => <Input id={id} {...bind("i18n_secret")} />}
            </Field>
            <div className="pg-grid">
              <Field label="Fallback locale">
                {(id) => <Input id={id} placeholder="en" {...bind("i18n_default_locale")} />}
              </Field>
              <Field label="App version">
                {(id) => <Input id={id} placeholder="1.0.0" {...bind("i18n_app_version")} />}
              </Field>
            </div>
          </Section>

          <Section title="Advanced">
            <Field label="Read local files">
              {(id) => (
                <Select id={id} options={READ_LOCAL_FILES} {...bind("read_local_files")} />
              )}
            </Field>
            <Field
              label="Additional data (JSON)"
              hint="Sent as additional_data. Not read by the current SDK build."
              error={errors.additional_data}
            >
              {(id) => (
                <textarea
                  id={id}
                  spellCheck={false}
                  {...bind("additional_data")}
                  className="pg-input pg-textarea"
                />
              )}
            </Field>
            <Field
              label="Extra params (JSON)"
              hint="Merged into the top level of the init config. Overrides the fields above."
              error={errors.extra_params}
            >
              {(id) => (
                <textarea
                  id={id}
                  spellCheck={false}
                  placeholder='{ "some_new_param": true }'
                  {...bind("extra_params")}
                  className="pg-input pg-textarea"
                />
              )}
            </Field>
          </Section>

          <Section title="Init payload preview">
            <p className="pg-section-hint">
              What <code>bqSurvey.init()</code> will receive after Apply. The
              widget also adds <code>onInit</code>.
            </p>
            <pre className="pg-preview">
              {draftPayload
                ? JSON.stringify(draftPayload, null, 2)
                : "Fix the errors above to see the payload."}
            </pre>
          </Section>

          <div className="pg-actions">
            <button type="submit" className="pg-apply" disabled={hasErrors}>
              Apply new settings
            </button>
            <button type="button" className="pg-reset" onClick={handleReset}>
              Reset to defaults
            </button>
          </div>
        </form>
      </aside>

      <main className="pg-main">
        <div className="pg-canvas">
          <BioniqQuizWidget {...initConfig} />
        </div>
      </main>
    </div>
  );
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="pg-section">
      <summary className="pg-section-title">{title}</summary>
      <div className="pg-section-body">{children}</div>
    </details>
  );
}

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  children: (id: string) => ReactNode;
}

function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  return (
    <div className="pg-field">
      <label htmlFor={id} className="pg-label">
        {label}
      </label>
      {children(id)}
      {error ? (
        <span className="pg-error">{error}</span>
      ) : (
        hint && <span className="pg-field-hint">{hint}</span>
      )}
    </div>
  );
}

function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input autoComplete="off" spellCheck={false} {...props} />;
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
