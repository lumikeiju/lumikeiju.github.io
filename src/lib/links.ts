import { withBasePath } from "./urls";

/**
 * Shared link helpers used by the project page components.
 */

/** Allowed URL schemes for rendered anchor hrefs. Blocks executable/data URLs. */
const SAFE_ABSOLUTE_SCHEMES = /^(https?:\/\/|mailto:)/i;

/** Returns true for absolute HTTP(S) links that should leave the project page context. */
export const isExternal = (href: string): boolean => /^https?:\/\//i.test(href);

/**
 * Returns true if the href uses a known-safe URL scheme.
 * Prevents javascript: and data: URLs from being rendered as links.
 */
export const isSafeHref = (href: string): boolean => {
  if (!href || /[\u0000-\u0020\u007f\\]/.test(href)) return false;
  if (SAFE_ABSOLUTE_SCHEMES.test(href)) {
    try {
      const url = new URL(href);
      return (
        url.protocol === "mailto:" ||
        ((url.protocol === "https:" || url.protocol === "http:") &&
          Boolean(url.hostname) &&
          !url.username &&
          !url.password)
      );
    } catch {
      return false;
    }
  }
  return (
    (href.startsWith("/") && !href.startsWith("//")) || href.startsWith("#")
  );
};

/** Throws during static rendering when project data contains an unsafe URL. */
export const assertSafeHref = (href: string): string => {
  if (!isSafeHref(href)) {
    throw new Error(`Unsafe link URL: ${href}`);
  }
  return href;
};

/** Attributes to apply to external anchors for safe `target="_blank"` usage. */
export const externalLinkAttrs = (href: string) =>
  isExternal(href)
    ? ({ rel: "noopener noreferrer", target: "_blank" } as const)
    : ({ rel: undefined, target: undefined } as const);

export const safeLinkAttrs = (href: string) => {
  const safeHref = assertSafeHref(href);
  return {
    href: withBasePath(safeHref),
    ...externalLinkAttrs(safeHref)
  };
};
