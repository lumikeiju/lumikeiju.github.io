---
name: update-changelog
description: Prepare a versioned Lumikeiju.dev changelog entry from recent commits
disable-model-invocation: true
---

<!-- @format -->

# Update the changelog

Use [Conventional Commits](https://www.conventionalcommits.org/), [Semantic Versioning](https://semver.org/), and [Keep a Changelog](https://keepachangelog.com/) to prepare release entries.

## Collect changes

1. Read [`CHANGELOG.md`](../../../CHANGELOG.md) and [`package.json`](../../../package.json).
2. Inspect commits since the latest versioned changelog entry with `git log --pretty=format:"%s"`.
3. Confirm the release version and scope with the user if they are unclear.

## Write the entry

- Use the version and release date provided by the user.
- Include `feat` commits under `### Features` and `fix` commits under `### Fixes`; omit other commit types.
- Rewrite terse subjects in plain language, retain useful scopes, and group related changes.
- Omit empty section headings.

## Apply and report

Insert the versioned entry after `## Unreleased` and before existing versions. Preserve prior release entries. Synchronize the `package.json` version. Report the added entry, omitted commits, and any suspicious commit categorization.
