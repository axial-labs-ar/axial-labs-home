# Pricing section redesign

Date: 2026-12-06 · Size: small change (one section, en + es copy)

## Intent

The current Pricing section is visually mixed and heavy to read: seven Mono labels, two lists with different visual languages (ruled factor rows plus an animated process timeline) and a message that contradicts itself ("fixed price" vs. "hourly or per project").

The section needs to say that pricing is flexible, and that small projects won't cost what a large one does, **without saying it explicitly**: no "affordable", no "cheap", no figures.

## Goals

- One reading path: heading → lead → size scale → CTA.
- A project-size scale where someone with a small project can place themselves.
- Flexibility in the billing model (hourly or per project) lives in the lead, not in fine print.

## Non-goals and anti-goals

- No prices, ranges or "starting at" figures.
- No timeframes on the scale (decided: they hint at cost too directly).
- Must not read as a service catalog or a price list.

## Approaches considered

- **A · Horizontal ruler (picked):** a 1px axis with four tick marks from small to large. It is the brand's axial element and the lightest of the three.
- **B · Numbered rows with a billing model per row:** too close to a catalog.
- **C · Size picker with a contextual readout:** hides the other sizes and adds state and interaction for little gain.

The user picked A, without timeframes.

## Design

Inside the existing panel (solid surface over the terrain backdrop, with Voltage registration corners):

```
// PRICING
Priced to the size of the work.
From a single fix to a full product. Pay by the hour or by the project, whichever fits.

SMALL                                                              LARGE
■────────────┬────────────────┬──────────────────┬──────────────────
A focused fix   A landing page    A marketing site    A product
Audit, bug,     One page,         Multi-page,         MVP or platform
one feature     launch-ready      bilingual, CMS

[Request a proposal →]   Brief → 30-min call → proposal in 48 h
```

- The scale is an `<ol>` of four stops. Each stop has a title and a one-line description, with a tick on the axis.
- The first tick is a filled Voltage square. It marks the small end as the place to start, and is the only Voltage on the scale.
- "Small / Large" are the two Mono end labels.
- The process collapses into the one-line note next to the CTA.
- Removed: `heading_sub`, `panel_label`, `panel_meta`, `factors_label`, `f1`–`f4`, `process_label`, `s1`–`s3`.

### Copy (draft, the user reviews it before merge)

| key | en | es |
|---|---|---|
| heading | Priced to the size of the work. | Un precio a la medida del trabajo. |
| lead | From a single fix to a full product. Pay by the hour or by the project, whichever fits. | Desde un ajuste puntual hasta un producto completo. Pagas por hora o por proyecto, lo que mejor te funcione. |
| scale_start / scale_end | Small / Large | Pequeño / Grande |
| z1 | A focused fix · Audit, bug, one feature | Un ajuste puntual · Auditoría, bug, una función |
| z2 | A landing page · One page, launch-ready | Una landing · Una página lista para lanzar |
| z3 | A marketing site · Multi-page, bilingual, CMS | Un sitio de marketing · Varias páginas, bilingüe, CMS |
| z4 | A product · MVP or platform | Un producto · MVP o plataforma |
| cta | Request a proposal | Pedir una propuesta |
| note | Brief → 30-min call → proposal in 48 h | Brief → llamada de 30 min → propuesta en 48 h |

## Builder's calls (stated, open to correction)

- Keep the terrain backdrop, the `§02` frame, the 3/9 grid and the "Terrain · seed" label. They are shared with Hero and Footer, so dropping them here would break consistency.
- Below the panel's ~640px container width, the axis turns vertical: the line on the left with the stops stacked.
- Motion: on entering view, the axis line draws left to right and the ticks appear in order, using `--ease-axial`. No motion under reduced motion. This replaces the current node animation.
- All values come from tokens, and `check-i18n` must pass.
