const URL_SCHEME_PATTERN = /^[a-z][a-z\d+.-]*:/i;

export const hasUrlScheme = (href: string): boolean =>
  URL_SCHEME_PATTERN.test(href);

export const withBasePath = (path: string): string => {
  if (hasUrlScheme(path) || path.startsWith("//") || !path.startsWith("/")) {
    return path;
  }

  const base = (import.meta.env?.BASE_URL ?? "/").replace(/\/$/, "");
  return `${base}${path}`;
};

export const absoluteUrl = (path: string, site?: URL | string): string => {
  const resolvedPath = withBasePath(path);

  if (hasUrlScheme(resolvedPath)) {
    const parsed = new URL(resolvedPath);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      throw new Error(`Unsupported metadata URL protocol: ${parsed.protocol}`);
    }
    return resolvedPath;
  }

  if (!site) return resolvedPath;
  return new URL(resolvedPath, site).href;
};
