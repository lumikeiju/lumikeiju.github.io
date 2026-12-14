# Operations and release checks

This site is static Astro output deployed through GitHub Pages and proxied by Cloudflare.

## Local validation

Run before shipping:

```powershell
bun install --frozen-lockfile
bun run format:check
bun run verify
```

The build must report zero errors and zero warnings. CI repeats these checks for pull requests and `main`. Manual workflow runs on other branches run checks only: they neither deploy nor share the production concurrency group.

## Manual accessibility checks

- Navigate every control and link using only the keyboard; confirm the skip link bypasses primary navigation and focus is always visible.
- Test at 200% browser zoom, a 320 CSS-pixel viewport, 1920 × 1080 desktop, and 1080 × 1920 portrait.
- Verify Windows forced-colors/high-contrast mode and reduced-motion mode.
- Confirm headings form a logical outline, external-link behavior is announced, and meaningful images have useful alternatives.
- Check final computed color contrast, including text or controls over images.

## Cloudflare requirements

GitHub Pages cannot define arbitrary response headers, so Cloudflare must enforce and monitor:

- HTTPS redirects and modern TLS;
- `Strict-Transport-Security`;
- `X-Content-Type-Options: nosniff`;
- framing denial through CSP `frame-ancestors 'none'` (and `X-Frame-Options: DENY` for legacy clients);
- `Referrer-Policy: strict-origin-when-cross-origin`;
- a restrictive `Permissions-Policy`;
- a Content Security Policy tested in report-only mode before enforcement.

The CSP must account for the inline seasonal initializer, SeasonalNav controls, and JSON-LD. Do not add `unsafe-eval`. Avoid `unsafe-inline`; use hashes for stable inline scripts where Cloudflare tooling permits.

Use `font-src 'self'` for the apex site. Astro bundles the [Atkinson Hyperlegible Next and Mono variable fonts](../src/fonts/) from Google Fonts with the [global font declarations](../src/styles/fonts.css). When updating the Latin and Latin Extended subsets, keep their Unicode ranges and [SIL licenses](../public/fonts/) in sync. Neither builds nor visitors need to contact Google Fonts.

After deployment, verify `/`, `/about/`, `/projects/`, `/projects/saarelai/`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, every internal project route, referenced local images, and the required response headers.

## Release hygiene

- Keep `package.json` and `CHANGELOG.md` versions synchronized.
- Keep `bun.lock` current and never bypass frozen-lockfile failures in CI.
- Keep TypeScript pinned to 6.0.3 while `astro check` does not support TypeScript 7; review Astro's migration path before upgrading.
- Dependabot excludes TypeScript 7 and later until that compatibility restriction is lifted.
- The temporary `css-what` override pins 8.1.0 because SVGO 4.1.0 and `css-select` 6 request 7.x. Remove it when both resolve to patched versions without the override, then rerun `bun audit` and `bun run verify`.
- Keep the package at the latest released version while changes are listed under Unreleased; bump it together with the dated release entry.
- Update pinned GitHub Action SHAs through reviewed Dependabot pull requests.
- Never store credentials in the repository or browser-delivered code.
