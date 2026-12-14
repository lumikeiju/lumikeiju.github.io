---
name: a11y-review
description: Review Lumikeiju.dev user-facing changes for WCAG 2.2 AA conformance
disable-model-invocation: true
---

<!-- @format -->

# Accessibility review

Review the requested UI scope against [the accessibility instructions](../../instructions/a11y.instructions.md). Restrict a targeted review to the specified files and their direct dependencies.

## Method

1. Inspect semantic structure, headings, landmarks, skip navigation, and accessible names.
2. Check keyboard behavior, tab order, focus visibility, and component states.
3. Review text and non-text contrast, color-only meaning, reflow, image alternatives, external links, reduced motion, and forced-colors behavior.
4. Verify 404 pages are `noindex` and structured data matches visible content when those files are in scope.

## Report

Provide:

1. A concise summary of accessibility health.
2. Findings ordered as **Must fix**, **Should fix**, then **Suggestion**, with file location, applicable WCAG criterion, and a concrete remediation.
3. Brief strengths.

Do not modify implementation as part of a review unless asked.
