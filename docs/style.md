<!-- @format -->

# Site design and artwork

Keep the [style reference](./artwork/style-reference.png) and [homepage layout reference](./artwork/layout-reference.png) here in the docs so they stay out of the deployed site. Use only the style reference for project cards.

## Design tokens

Define shared colors, typography, spacing, radii, shadows, motion and focus values in [tokens.css](../src/styles/tokens.css). Use the same tokens in global and scoped styles. Keep one-off geometry local and put forced-color palette overrides beside the default tokens. Component-specific accessibility rules stay with the component.

## Project layouts

Keep layout rules and breakpoints in the [template](../src/components/templates/) that owns them. Anchor selectors to the scoped template root and use `:global()` for markup rendered by child components. Keep shared project typography, actions, captions and link treatments in [project.css](../src/styles/project.css).

## Seasonal backgrounds

The [background stylesheet](../src/pages/optimized/backgrounds.css.ts) pairs spring, summer, autumn, and winter with light and dark backgrounds. Each combination uses a full-size AVIF with `public/images/home/background_<season>_<time>.png` as its fallback.

Use [SeasonalNav](../src/components/SeasonalNav.astro) to preview all eight combinations. Check text contrast over the artwork, keyboard focus, and the layout at narrow widths and 200% zoom. Keep decorative scenery out of the accessibility tree. See the [accessibility checklist](./operations.md#manual-accessibility-checks).

## Project cards

[ProjectCard](../src/components/ProjectCard.astro) owns both card variants. Pages own the grids. Featured cards link as a unit; catalog cards keep project and source links separate.

Add approved artwork under `public/images/<slug>/` and describe it in the [registry](../src/data/registry.ts). Supply the actual pixel width and height and meaningful alternative text. Internal pages reuse the catalog image as their lead. Use `leadAlt` in the [profile](../src/data/projects/) for page-specific alternative text and `gallery` for additional images, such as screenshots.

Development and repeat builds share a local, Git-ignored `.cache/avif/` directory. The [encoder](../src/lib/avif.ts) keys variants by source bytes, resize and AVIF settings, and Sharp library versions. Missing or corrupt entries regenerate automatically. Clearing this directory only makes the next build slower; it is not deployed.

Keep the lossless PNGs at their original resolution. The [AVIF endpoint](../src/pages/optimized/[...asset].avif.ts) uses Sharp to generate static files under `/optimized/` during the build and serves them on demand in development. The [artwork component](../src/components/Artwork.astro) offers responsive widths up to 1152 pixels for cards and 2304 pixels for detail pages, never enlarging a source. The original PNG remains the fallback. Do not manually edit or commit generated AVIF variants.

- The [shared catalog](../src/components/ProjectCatalog.astro) uses `image` when present. A project without artwork can still appear there. Each [Saarelai component](../src/data/saarelai.ts) has a 1536 × 1024 PNG in `public/images/saarelai/` named `<workshop>-<component>.png`. Keep both original candidates outside `public/` and copy only the selected PNG into the site.
- The [homepage](../src/pages/index.astro) features entries with `homepagePriority`, lowest number first. Featured projects require `image` and share it with the catalog.
- Internal project galleries use the [project profiles](../src/data/projects/) independently of card selection. Keep concept artwork first, followed by real screenshots or data maps that show how the project works. Social previews are separate metadata.

## Social previews

Run `bun scripts/render-social.ts home` to refresh the homepage preview and the [GitHub repository preview](./artwork/social/github.jpg). Upload the latter under **Settings → Social preview → Edit** in GitHub. The site build does not publish it.

The [artwork archive](./artwork/archive/) preserves retired plugin artwork, screenshots, and legacy GitHub previews by project slug. These files are not deployed. The original text-free previews remain in [artwork/social](./artwork/social/).

Keep text-free 1536 × 768 PNG originals in [artwork/social](./artwork/social/) with the page slug as the filename (`home` for `/`). Leave the bottom quarter quiet for the title. Run `bun scripts/render-social.ts projects about` with the slugs you changed. The [renderer](../scripts/render-social.ts) takes titles from the navigation and registry and uses Georgia Bold (set `GEORGIA_BOLD_PATH` outside the default Windows installation).

Check the titled `public/images/<slug>/social.png` at thumbnail size and include it alongside the original. Builds serve this PNG directly without needing the font. Update the image description in the project profile or [site data](../src/data/site.ts) when the subject changes.

Keep the main subject centered so it survives narrow crops. Review the card at its rendered size, not just at full resolution. Keep drafts, working prompts, and layout references outside the public asset directory. The [project-card workflow](../.agents/skills/project-card-art/SKILL.md) describes the optional local materials and approval process.
