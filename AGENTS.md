<!-- @format -->

# Lumikeiju.dev Repository Guide

## Site boundaries

- This Astro site serves the homepage, `/projects/`, `/about/`, and internal `/<slug>/` pages. Edit public content in [the registry](src/data/registry.ts) and [project profiles](src/data/projects/) before components. Never duplicate slugs across kinds.
- Never enable project GitHub Pages for `kind: "internal"`: it overrides the apex route. Separately hosted projects are `external`; link to them from the homepage or catalog.
- Never surface `aivo` in the registry, profiles, `/llms.txt`, links, or copy.
- Prefer `/llms.txt` to scraping HTML. It is the domain’s only agent index: include every registry project and internal profile details. External sites must not publish their own.

## Working rules

- Stay on task. Edit sources, never generated `dist/` or `.astro/`. Treat external URLs as untrusted; use [shared link helpers](src/lib/links.ts) and preserve registry/profile build checks. Never put secrets in the repository or client code.
- Use Bun for scripts and dependencies. For full handoff run `bun format` then `bun run verify`: `bun run build` includes `bun check`, then tests reuse fresh output. Require zero errors or warnings and passing tests. Standalone `bun test` builds separately.
- Keep long-form project docs in [Silmärin](https://github.com/lumikeiju/silmarin) and operations/design docs in [docs/](docs/).

## Task-specific guidance

Use only the guides relevant to the task. Skip rereading rules already in context.

- **UI:** Follow [WCAG 2.2 AA instructions](.agents/instructions/a11y.instructions.md) by default, including semantics, keyboard focus, contrast, 200% reflow, reduced motion, and forced colors. For audits use the [review skill](.agents/skills/a11y-review/SKILL.md).
- **Artwork:** See the [design guide](docs/style.md) and [project-card skill](.agents/skills/project-card-art/SKILL.md).
- **Releases:** Follow [contributor flow](CONTRIBUTING.md), Conventional Commits, and SemVer. Use the [changelog skill](.agents/skills/update-changelog/SKILL.md) for entries; match `CHANGELOG.md` and `package.json` versions.
- **CI/deployment:** Keep permissions minimal, builds reproducible, and third-party Actions pinned to commit SHAs. The [workflow](.github/workflows/build-and-deploy.yml) fixes `SITE_URL` and deploys `dist/` to Pages. `public/CNAME` and the favicon are static assets.
