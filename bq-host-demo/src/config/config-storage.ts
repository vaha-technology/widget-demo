import { DEFAULT_CONFIG, type PlaygroundConfig } from "./playground-options";

const STORAGE_KEY = "bq_playground_config";

/**
 * Reads the saved config and merges it over the defaults, so fields added
 * after a user last saved still get a value. Falls back to defaults if the
 * stored value is missing or corrupted.
 */
export function loadConfig(): PlaygroundConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const saved: unknown = JSON.parse(raw);
    if (typeof saved !== "object" || saved === null) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...(saved as Partial<PlaygroundConfig>) };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(config: PlaygroundConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export function clearConfig(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/** Parses a JSON-object form field. Returns an error message instead of throwing. */
export function parseJsonObject(
  text: string,
): { data: Record<string, unknown> } | { error: string } {
  if (!text.trim()) return { data: {} };
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return { error: "Must be a JSON object, e.g. { \"source\": \"direct-mail\" }" };
    }
    return { data: value as Record<string, unknown> };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Invalid JSON" };
  }
}
