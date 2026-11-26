// Cached per URL, so several widgets (or a StrictMode double-mount) share one download.
const scriptPromises = new Map<string, Promise<void>>();

export function loadStylesheet(href: string): void {
  if (document.querySelector(`link[href="${href}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

export function loadScript(src: string): Promise<void> {
  const cached = scriptPromises.get(src);
  if (cached) return cached;

  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromises.delete(src);
      script.remove();
      reject(new Error(`Failed to load widget script: ${src}`));
    };
    document.body.appendChild(script);
  });

  scriptPromises.set(src, promise);
  return promise;
}
