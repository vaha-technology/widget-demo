# Bioniq Survey – Host Demo

Example host app showing how to inject the Bioniq survey widget into a React page.

## Running

```bash
cd bq-host-demo
npm install
npm run dev
```

The widget should load on localhost straight away. If it doesn't, the API or S3 bucket is probably geo-restricted and needs network configuration on Bioniq's end. Contact Igor Luczko <igor@bioniq.com>.

The widget's JS and CSS URLs come from `.env` (`VITE_BIONIQ_JS_URL`, `VITE_BIONIQ_CSS_URL`). They currently point at staging.

## Deployment and password protection

On Heroku, `npm start` runs `server.js`, which serves the built `dist/` folder. To put the site behind HTTP Basic Auth, set both config vars:

```bash
heroku config:set BASIC_AUTH_USER=<user> BASIC_AUTH_PASSWORD=<password> -a <app>
```

If either one is unset, the site is public. To try it locally: `npm run build && BASIC_AUTH_USER=demo BASIC_AUTH_PASSWORD=demo npm start`.

## Project layout

| File | Purpose |
| --- | --- |
| `src/components/survey-widget.tsx` | `BioniqQuizWidget`: loads the SDK assets and calls `init()` once. **This is the part a host integrates.** |
| `src/lib/load-assets.ts` | Script/stylesheet injection, de-duplicated per URL. |
| `src/components/bioniq-playground.tsx` | Demo control panel for trying different configs. |
| `src/config/playground-options.ts` | Countries, locales, surveys, themes and default config. |
| `src/config/config-storage.ts` | Saves the playground config to `localStorage`. |
| `server.js` | Production static server with optional Basic Auth. |

## Using the widget

```tsx
<BioniqQuizWidget
  questionnaire_key="hlf_questionnaire_test"
  host_context="herbalife"
  distributor_id="999-PROMO"
  country_code="PL"
  locale="pl-PL"
  selector="#bq-survey"
  onInit={() => console.log("host callback: Survey Loaded!")}
/>
```

### Init params (SDK v0.3.2)

| Param | Notes |
| --- | --- |
| `selector` | Mount target. Defaults to `#app` in this wrapper (the SDK's own default is `#bq-survey`). |
| `questionnaire_key` | The current SDK build always loads `hlf_survey`, whatever value is passed. |
| `locale`, `country_code` | Market and language. |
| `host_context` | `"flight"` turns on Conviva tracking (and a disclaimer for FR). |
| `distributor_id` | Sent as the lead's sponsor ID and to analytics. |
| `callback_url` | Where the post-quiz checkout button goes. |
| `email_to_prefill`, `name_to_prefill` | Prefill the lead form. |
| `read_local_files` | Boolean flag. |
| `i18n` | `{ distribution, secret, defaultLocale, appVersion }` for Phrase OTA. The SDK has built-in defaults. |
| `onInit` | Called after the widget mounts. The SDK also dispatches a `vue_app_ready` window event. |
| `questionnaire_theme`, `additional_data` | Not read by the current SDK build. |

Every param can be set from the playground's control panel. "Init payload preview" shows exactly what will be sent.

- The SDK is initialised **once per mount**, using the props from the first render. To apply a new config, reload the page (the playground does this) or remount the component with a new `key`.
- Any extra props are passed through to the SDK's `init()` as-is.
- If the script fails to load, or `window.bqSurvey.init` doesn't appear within 2 seconds, the component shows an error message.

## Locales

Pass `locale` as a string, e.g. `locale="pl-PL"`. Supported locales are listed in `LOCALES` in `src/config/playground-options.ts`. Any other value renders English.

## Vanilla JS demo

`html-demo/` contains a framework-free version. See `html-demo/readme.md`.
