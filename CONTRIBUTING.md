<!-- @format -->

# Contributing

This project does not accept external contributions.

Read [AGENTS.md](AGENTS.md) first — it covers architecture, commits, versioning, formatting, and accessibility expectations.

## Local setup

```powershell
bun install --frozen-lockfile
bun run dev      # local preview
bun run verify   # type-check, build once, then test that output
bun check        # Astro-aware type checking
bun test         # tests a fresh temporary build; no prior build required
bun run build    # check, then astro build — must pass with zero errors/warnings
bun format       # Prettier
bun format:check # CI formatting check
```

## Adding or modifying projects

1. Add or edit a `RegistryEntry` in [`src/data/registry.ts`](src/data/registry.ts).
2. If `kind: "internal"`, add `ProjectDetails` in [`src/data/projects/<slug>.ts`](src/data/projects/) and register it by slug in [`src/data/projects/index.ts`](src/data/projects/index.ts). Keep the name, slug, tagline, and repository URL in the registry. Use `repositoryDescription` for the repository action and `links` for additional destinations.
3. If `kind: "external"` and `status: "live"`, provide and verify its destination. A path on `lumikeiju.dev` needs a separate deployment only if this site does not build it. For example, this site builds [the Saarelai catalog](src/pages/projects/saarelai/index.astro). Coming-soon entries do not need a destination. See [AGENTS.md → Site boundaries](AGENTS.md#site-boundaries).
4. Never duplicate a slug across kinds.

The dynamic route `src/pages/[slug]/index.astro` picks up internal entries automatically. [`src/pages/llms.txt.ts`](src/pages/llms.txt.ts) includes every registry entry, internal and external; external project sites do not publish their own `llms.txt`.

## In scope

- Apex homepage and internal project mini-pages.
- The full project catalog and About page.
- The central `/llms.txt` covering every project.
- Shared layout, theme, and components in `src/components/` and `src/layouts/`.
- Vendor-neutral AI agent resources in [`.agents/`](.agents/).

## Out of scope

- Long-form usage docs for any project — those live in [Silmärin](https://github.com/lumikeiju/silmarin).

## Guides and checks

- Use the [operations guide](docs/operations.md) for deployment and release checks and the [design guide](docs/style.md) for site design and artwork.
- Follow the [accessibility instructions](.agents/instructions/a11y.instructions.md) for user-facing changes and the [accessibility review skill](.agents/skills/a11y-review/SKILL.md) for reviews.
- CI uses a frozen lockfile and runs `bun format:check`, `bun run build`, and `bun test`. It sets `TEST_BUILT_SITE=1` for the test step to check the exact `dist/` output that can be deployed. Pull requests and manual runs on other branches do not deploy.

## Common commit scopes

`homepage`, `registry`, `layout`, `carousel`, `theme`, `a11y`, `seo`, `docs`, `ci`, plus project slug scopes (`arkki-snappi`, `improve-node`, …) for single-project edits.

## Releases

When a release-worthy change lands on `main`, follow [the changelog skill](.agents/skills/update-changelog/SKILL.md), prepend an entry to [`CHANGELOG.md`](CHANGELOG.md), and keep its version synchronized with [`package.json`](package.json).

## Pull requests

1. Branch `type/scope/short-description`.
2. Focused Conventional Commits.
3. Run `bun format` then `bun run verify` with zero errors or warnings.
4. Open the PR with a description of the change and any data / docs impact.
