---
name: project-card-art
description: "Use when creating or revising Lumikeiju.dev project-card artwork and prompts, reviewing generated candidates, or preparing the next Tarralappu image draft for this repository."
---

# Project card artwork

## Sources and boundaries

- Work from [style_project.md](../../../local-storage/style_project.md) and its [global style guide](../../../local-storage/style.md). These files are local and Git-ignored; if unavailable, ask the user for the current working prompts and style reference.
- Preserve the shared visual style, each project's assigned season, and the project meanings in [the registry](../../../src/data/registry.ts). Do not alter unrelated prompts or existing images.
- **The human starts every image generation.** Do not click **Generate**, a refinement's generation **Refine** button, or **Random**, and do not call a generation API. Creating an editable draft is allowed.
- Generation and site integration are separate. Do not overwrite, approve, or integrate candidates without the user's approval.

## Project-card iteration

1. Keep a named Tarralappu Prompt Board note synchronized with the project's current prompt. For each project, the human generates **two initial outputs**. If they do not exist, prepare a draft configured for two and wait for the human; do not invent results or substitute forks if the model cannot produce the requested count.
2. Inspect both images individually at full size in Tarralappu using the image viewer and browser screenshots. Check the actual images, not just thumbnails or generated descriptions. Evaluate card-size legibility at approximately 150–300 px and the documented narrow and portrait crops.
3. Identify what works and concrete issues in each output. Check subject fidelity, style, season, lighting, unwanted text, and physical and semantic logic. In particular, bridges should meet supported landings; railing posts and rails must connect to their decks. Check for broken routes, floating or fused objects, impossible intersections, inconsistent scale, and shadows.
4. Revise the project's **original prompt in place**, retaining successful elements and adding specific protections against observed or likely structural artifacts. Put brief review notes outside the copyable prompt; do not claim defects that are not visible. Update that project's Prompt Board note to match the revised prompt without changing unrelated notes.
5. Create a **new independent sketch chain** with the revised prompt and **four outputs**. Select the original model unless the user requests a change. Use **New Sketch** → **Create Draft**, or send the project's Prompt Board note to that model to create an editable draft. Neither action runs generation; do not use a refinement branch for this pass.
6. Follow the working guide's settings: **3:2**, highest supported quality, and 2K opaque PNG where available. Attach the approved style description and Style Reference, not a homepage layout reference, seasonal background, or previous output unless requested. **Outputs = 4** means four images in one draft, not four forks or a change to Parallel. Report unavailable capabilities rather than silently substituting settings.
7. Verify the new draft's prompt matches the document, and confirm its model, attachments, settings, and output count. Blur numeric inputs and allow autosave to finish. Keep the essential subject within the central 45% of the width and middle 70% of the height, as required by the working guide.
8. Leave generation to the human and report the observed issues, changes, and prepared draft. Mention if Tarralappu cannot estimate its cost; local caps are not provider billing limits.
