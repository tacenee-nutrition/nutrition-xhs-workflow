# Workflow contract

## Contents

1. Inputs and output directory
2. Run states and gates
3. Artifact contract
4. End-to-end procedure
5. Recovery and revisions

## 1. Inputs and output directory

Accept screenshots, PDFs, documents, web links, captions, pasted notes, or combinations of them. Separate user instructions from source-document content. Store a run at:

```text
{project-root}/image-cards/{topic-slug}/
```

Use a 2-4 word kebab-case slug. If the directory exists, do not merge silently; create a timestamped slug or obtain permission to continue the existing run.

Initialize with:

```bash
node {skill-dir}/scripts/init_run.mjs \
  --project "{project-root}" \
  --slug "{topic-slug}" \
  --title "{Chinese title}" \
  --input "{file1}" --input "{file2}"
```

## 2. Run states and gates

Use this order in `run-manifest.json`:

```text
intake
→ researched
→ awaiting-content-confirmation
→ content-confirmed
→ awaiting-visual-confirmation
→ visual-confirmed
→ prompts-ready
→ anchor-generated
→ anchor-approved
→ rendering
→ qa
→ released
```

Required gates:

| Gate | Meaning |
|---|---|
| `source_extracted` | Every input was reviewed and recorded in `extraction.md`. |
| `evidence_reviewed` | Material claims were classified and sources recorded. |
| `content_confirmed` | User approved the corrected manuscript. |
| `visual_plan_confirmed` | User completed `baoyu-xhs-images` Smart Confirm. |
| `anchor_approved` | User accepted image 1 as the character/style anchor. |
| `manual_visual_qa` | Text, anatomy, food mapping, and layout were visually reviewed. |
| `automatic_qa` | `validate_run.mjs` passed for the release candidate. |

Never infer a user approval from silence or an earlier unrelated approval.

## 3. Artifact contract

```text
image-cards/{slug}/
├── inputs/                         # immutable raw inputs
├── refs/
│   ├── character-concept.png
│   ├── approved-cover-anchor.png
│   ├── cap-color-reference.jpg
│   └── brand-lock.md
├── extraction.md                   # source-by-source transcription
├── claims.md                       # claim matrix and decisions
├── sources.md                      # direct URLs and access dates
├── source-{slug}.md                # approved baoyu input manuscript
├── post-copy.md                    # Xiaohongshu title/body/hashtags
├── analysis.md                     # baoyu content/visual analysis
├── outline.md                      # confirmed page plan
├── prompts/NN-{type}-{slug}.md     # full final prompts
├── NN-{type}-{slug}.png            # accepted images
└── run-manifest.json               # state, settings, cards, gates
```

Use `-candidate`, `-v2`, or another version suffix for iterations. Keep rejected images and their prompts until release.

## 4. End-to-end procedure

### A. Intake and extraction

1. Copy all raw inputs through `init_run.mjs`.
2. Order carousel screenshots by their visible page number, not filename alone. Record duplicate or missing page numbers.
3. Transcribe headings, foods, quantities, units, preparation state, protein, energy, and caveats.
4. Record unreadable text and visual ambiguity instead of guessing.

### B. Research and normalization

1. Create one row per claim in `claims.md`.
2. Prefer authoritative food-composition databases, public-health agencies, peer-reviewed consensus documents, and the actual product label.
3. Normalize units and distinguish per-serving from per-100 g values.
4. Distinguish cooked from raw weight, drained from undrained weight, and branded from generic products.
5. Recalculate totals from the accepted ingredient estimates. Do not preserve a source total that conflicts with its own parts.
6. Use ranges and “约” when biological or brand variation makes a single exact value misleading.

### C. Content package and approval gate 1

1. Write the normalized manuscript using `source-manuscript-template.md`.
2. Write 3-5 search-oriented titles, a concise post body, disclaimers, and hashtags in `post-copy.md`.
3. Present: retained ideas, corrected claims, omitted claims, remaining uncertainties, and proposed positioning.
4. Set state to `awaiting-content-confirmation` and stop.
5. On approval, set `gates.content_confirmed=true` and state to `content-confirmed`.

### D. Visual analysis and approval gate 2

1. Load `baoyu-xhs-images` preferences from the first matching `EXTEND.md`.
2. Run its analysis framework on `source-{slug}.md` and create `analysis.md`.
3. Recommend a strategy, style, layout, palette, page count, and swipe flow. Respect saved preferences but treat them as recommendations.
4. Present the Smart Confirm options exactly as required by `baoyu-xhs-images`.
5. Set state to `awaiting-visual-confirmation` and stop.
6. On approval, set `gates.visual_plan_confirmed=true`, state to `visual-confirmed`, and write `outline.md`.

### E. Prompting and image generation

1. Write every prompt before rendering. Include exact on-card copy, composition, role of food visuals, character lock, negative constraints, and 3:4 target.
2. Copy the bundled identity assets only into image 1's direct references. Add the same character text lock to every card.
3. Generate image 1 first. Set state to `anchor-generated` and stop for anchor approval.
4. After approval, set `gates.anchor_approved=true`, state to `anchor-approved`, and generate cards 2+ using image 1 as the only direct reference.
5. Keep the mascot visible but subordinate to dense nutrition information. Never let the body or cap hide numeric labels.

### F. QA and release

1. Check exact Chinese text against `outline.md`.
2. Check exactly one mascot, two arms, two hands, five fingers per hand, and no facial features or wrist accessories.
3. Check food-image/label correspondence and serving-size plausibility.
4. Check visual hierarchy, safe margins, 3:4 dimensions, series consistency, and no watermark.
5. Regenerate only the failed card from a new prompt/output version.
6. Mark accepted card records in `run-manifest.json`, run the validator, then set `automatic_qa=true` only after it passes.
7. Set `manual_visual_qa=true` only after visual inspection. Release only when every gate passes.

## 5. Recovery and revisions

- Before overwriting a manuscript, outline, prompt, image, or manifest, rename the old file to `<stem>-backup-YYYYMMDD-HHMMSS.<ext>`.
- If research changes the content after approval, clear both content and visual approvals and return to `awaiting-content-confirmation`.
- If only one card's wording or anatomy fails, keep upstream approvals and regenerate that card with a versioned prompt.
- If the cover identity drifts, reject the anchor and do not generate downstream cards from it.
- Never use raster overlays to fix text or anatomy.
