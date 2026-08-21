# Nutrition evidence and QA rules

## Contents

1. Evidence hierarchy
2. Claim matrix
3. Numeric normalization
4. Editorial safety
5. Common failure modes

## 1. Evidence hierarchy

Use primary and authoritative sources. Prefer, in order:

1. The exact product's official nutrition label for branded yogurt, protein powder, bread, tortillas, sauces, or bars.
2. Government food-composition databases for generic foods, such as USDA FoodData Central or an official national food-composition table.
3. Government or professional-body guidance for dietary patterns and health claims.
4. Peer-reviewed systematic reviews or consensus statements when a mechanism or outcome claim is unavoidable.

Do not use a social-media post, search-result snippet, reseller page, or AI-generated summary as final evidence.

## 2. Claim matrix

Create `claims.md` with one row per claim:

| id | source claim | normalized claim | status | evidence | editorial action |
|---|---|---|---|---|---|
| C01 | Original wording/value | Corrected Chinese wording/value | verified / adjusted / label-dependent / unsupported | Direct URL or source record | keep / revise / omit |

- `verified`: source directly supports the normalized claim.
- `adjusted`: source idea is usable but quantity, range, unit, or wording changed.
- `label-dependent`: value varies materially by brand or recipe; show a range and tell readers to check the label.
- `unsupported`: omit the claim or clearly present it as an unverified source assertion, never as advice.

## 3. Numeric normalization

- Keep energy units consistent: use `千卡（kcal）` in Chinese copy.
- Keep mass/volume units consistent: `g`, `ml`, and household measures with gram equivalents where practical.
- State whether weight is raw, cooked, drained, or edible portion.
- Do not add broad ranges mechanically. Recalculate meal totals from the selected ingredient assumptions.
- Protein and energy totals must be compatible with their ingredient rows.
- If product labels vary, write `约 X–Y g` and `以包装营养成分表为准`.
- Treat sauces, cheese, nut portions, cooking oils, and sweeteners as energy-sensitive details even when protein is small.
- Avoid implying that every adult needs exactly 30 g protein per meal. Frame it as a practical example or adjustable target.

## 4. Editorial safety

- Avoid disease treatment, guaranteed fat-loss, detox, metabolism-boosting, or “fat-burning food” claims.
- Avoid universal prescriptions. Tie serving size to body size, total diet, training, appetite, and medical context.
- Add a concise notice for minors, pregnancy/lactation, kidney disease, metabolic disease, allergies, or other special needs to seek individualized professional advice.
- Keep disclaimers concise enough for social media but present in the manuscript and ending card.
- Prefer language such as `可以作为`, `约`, `按需求调整`, and `不等于` over absolutes.

## 5. Common failure modes

- Mixing raw-meat protein values with cooked-meat serving weights.
- Treating “Greek-style” yogurt and high-protein strained yogurt as nutritionally identical.
- Assigning one fixed value to milk, bread, tortillas, protein powders, or sauces across brands.
- Counting plant and animal portions inconsistently or using unclear edible weights.
- Repeating source arithmetic when ingredient values do not sum to the stated total.
- Letting a high-protein headline obscure fiber, produce, total energy, saturated fat, sodium, or food preference.
