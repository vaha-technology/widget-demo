import { memo, useEffect, useRef, useState } from "react";
import { loadScript, loadStylesheet } from "../lib/load-assets";

export interface BioniqQuizWidgetProps {
  questionnaire_key: string;
  host_context: string;
  /** CSS id selector of the element the widget mounts into. Defaults to "#app". */
  selector?: string;
  locale?: string;
  country_code?: string;
  distributor_id?: string;
  callback_url?: string;
  questionnaire_theme?: string;
  email_to_prefill?: string;
  name_to_prefill?: string;
  additional_data?: Record<string, unknown>;
  /** Boolean flag read by the SDK. Omit it to use the SDK's default. */
  read_local_files?: boolean;
  /** Phrase OTA translation settings. Omitted fields use the SDK's built-in values. */
  i18n?: {
    distribution?: string;
    secret?: string;
    defaultLocale?: string;
    appVersion?: string;
  };
  onInit?: () => void;
  /** Any extra fields are passed through to the SDK as-is. */
  [key: string]: unknown;
}

/** Config passed to the SDK's init(). */
export interface BioniqSurveyConfig extends BioniqQuizWidgetProps {
  selector: string;
}

interface BioniqSdk {
  init?: (config: BioniqSurveyConfig) => void;
}

declare global {
  interface Window {
    bqSurvey?: BioniqSdk;
    quiz?: BioniqSdk;
  }
}

const JS_URL = import.meta.env.VITE_BIONIQ_JS_URL;
const CSS_URL = import.meta.env.VITE_BIONIQ_CSS_URL;

// After the script loads, the SDK global may register a moment later.
// Poll for it every 100ms, for up to 2 seconds.
const SDK_POLL_INTERVAL_MS = 100;
const SDK_POLL_MAX_ATTEMPTS = 20;

const getSdk = () => window.bqSurvey ?? window.quiz;

/**
 * Loads the Bioniq SDK assets and calls init() once.
 *
 * The SDK is initialised a single time per mount, with the props from the
 * first render. Changing props later has no effect, so to apply a new config
 * either reload the page or remount the component with a new `key`.
 */
export const BioniqQuizWidget = memo(function BioniqQuizWidget(
  props: BioniqQuizWidgetProps,
) {
  // Capture the first-render props: init() must only ever see one config.
  const [initialProps] = useState(props);
  const mountId = (initialProps.selector ?? "#app").replace(/^#/, "");

  // Guards against a second init(), e.g. from React StrictMode re-running effects.
  const hasInitialized = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (hasInitialized.current) return;

    if (!JS_URL) {
      setError("VITE_BIONIQ_JS_URL is not set. Check your .env file.");
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const startWidget = (attempt = 0) => {
      if (cancelled || hasInitialized.current) return;

      const sdk = getSdk();
      if (sdk?.init && document.getElementById(mountId)) {
        hasInitialized.current = true;
        sdk.init({ ...initialProps, selector: `#${mountId}` });
        return;
      }

      if (attempt >= SDK_POLL_MAX_ATTEMPTS) {
        setError(
          "Widget script loaded, but window.bqSurvey.init was not found.",
        );
        return;
      }
      timer = setTimeout(() => startWidget(attempt + 1), SDK_POLL_INTERVAL_MS);
    };

    if (CSS_URL) loadStylesheet(CSS_URL);

    loadScript(JS_URL).then(
      () => startWidget(),
      (e: Error) => {
        // Usually a network issue: geo-restriction of the API or S3 bucket.
        if (!cancelled) setError(e.message);
      },
    );

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [initialProps, mountId]);

  return (
    <div className="bioniq-widget-wrapper">
      {error && (
        <div className="bioniq-widget-error" role="alert">
          {error}
        </div>
      )}
      <div id={mountId} />
    </div>
  );
});
