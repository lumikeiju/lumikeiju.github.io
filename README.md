<!-- @format -->

# Lumikeiju.dev

<p align="center">
  <img src="docs/artwork/social/github.jpg" alt="A golden paper boat follows a winding river toward a lantern in a mountain valley at dusk." width="100%" />
</p>

<p align="center">
  <strong>Mapping the little things.</strong><br />
  Open-source tools and maps for the details that matter, from places of belonging to the pathways that connect them.
</p>

<p align="center">
  <a href="https://github.com/lumikeiju/lumikeiju.github.io/actions/workflows/build-and-deploy.yml"><img src="https://github.com/lumikeiju/lumikeiju.github.io/actions/workflows/build-and-deploy.yml/badge.svg?branch=main" alt="Build and deployment status" /></a>
  <a href="https://www.w3.org/TR/WCAG22/"><img src="https://img.shields.io/badge/accessibility-WCAG%202.2%20AA%20target-2ea44f" alt="Accessibility target: WCAG 2.2 Level AA" /></a>
  <a href="https://astro.build/"><img src="https://img.shields.io/badge/Astro-191919?logo=astro" alt="Built with Astro" /></a>
  <a href="https://bun.sh/"><img src="https://img.shields.io/badge/Bun-black?logo=bun" alt="Bun" /></a>
</p>

<p align="center">
  <a href="https://lumikeiju.dev/"><strong>Visit Lumikeiju.dev</strong></a>
  &nbsp;·&nbsp;
  <a href="https://lumikeiju.dev/projects/">Projects</a>
  &nbsp;·&nbsp;
  <a href="https://lumikeiju.dev/about/">About me</a>
  &nbsp;·&nbsp;
  <a href="https://lumikeiju.dev/llms.txt">Agent index</a>
</p>

This repository contains the source code and artwork for Lumikeiju.dev, a personal website and project portfolio featuring OpenStreetMap tools, maps, and open-source experiments.

## What you can explore

- **Browse the [project catalog](https://lumikeiju.dev/projects/).** Find interactive maps, editing tools, datasets, and the source code behind them.
- **Visit the [Saarelai workshops](https://lumikeiju.dev/projects/saarelai/).** Explore JOSM plugins, presets, styles, and validators. Each component links directly to its directory on GitHub.
- **Read the [Silmärin guides](https://lumikeiju.dev/silmarin/).** Find documentation for my open-source projects.
- **Change the scenery.** Pick a season and switch between day and night to see the paper landscapes in a different light.

## How it works

Astro builds the site from a shared [project registry](src/data/registry.ts), [project profiles](src/data/projects/), and [Saarelai workshop list](src/data/saarelai.ts). The same data powers the homepage, catalog, and the domain’s single [llms.txt](https://lumikeiju.dev/llms.txt) index. Builds don’t need the GitHub API.

Internal projects get a page at `/<slug>/`. External entries link to an existing destination. Keep GitHub Pages disabled on internal project repositories: a separate deployment would override the page on Lumikeiju.dev.

## Get started

Visit the [live site](https://lumikeiju.dev/) or run it locally with the [Bun](https://bun.sh/) version pinned in [package.json](package.json).

```sh
bun install --frozen-lockfile
bun run dev
```

Open <http://localhost:4321/> in your browser.

To format, check, test, and preview the production build:

```sh
bun format
bun run verify
bun preview
```

`bun run verify` checks types, builds the site once, and tests that output. Standalone `bun test` creates a fresh temporary build.

## Documentation

| Document | What it covers |
| --- | --- |
| [Maintainer guide](CONTRIBUTING.md) | Adding projects, running checks, and preparing releases |
| [Design and artwork](docs/style.md) | Seasonal landscapes, project cards, and social previews |
| [Accessibility](.agents/instructions/a11y.instructions.md) | Keyboard navigation, contrast, zoom, and reduced motion |
| [Operations](docs/operations.md) | GitHub Pages, Cloudflare, and deployment checks |
| [Changelog](CHANGELOG.md) | Notable changes by release |

## Release and deployment

The [build and deploy workflow](.github/workflows/build-and-deploy.yml) publishes `dist/` to GitHub Pages at [lumikeiju.dev](https://lumikeiju.dev/) from `main`. Pull requests and manual runs on other branches run checks without deploying.
