# Pricing Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the factors list and process timeline in the Pricing section with a single small-to-large project-size scale on a horizontal axis, plus one-line copy that signals flexible billing.

**Architecture:** Rewrite `src/sections/Pricing/Pricing.tsx` and its CSS module in place. Keep the `SectionFrame`, terrain backdrop, intro column and panel shell. Replace the panel body with an `<ol>` scale. Swap the copy keys in both locale files. Motion stays CSS-driven, keyed off the existing `data-inview` attribute.

**Tech Stack:** Next.js 15, React 19, next-intl v3, CSS Modules + tokens, motion/react, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-06-pricing-redesign-design.md`

## Global Constraints

- Work in place on `main`. The Pricing files already carry uncommitted changes, and a worktree would lose them. Commit only when the user says so.
- Every CSS value comes from a token (`var(--…)`). No hex literals in `src/`.
- No prices, ranges or timeframes anywhere in the section.
- Copy is exactly the spec's table. Spanish is hand-written as given there.
- Voltage appears only on the first tick, the existing registration corners and the CTA.
- Easing: `var(--ease-axial)`. Nothing moves under `prefers-reduced-motion: reduce`.
- `npm run check-i18n`, `npm run lint` and `npm run build` pass.

## Review Focus

1. Spanish titles ("Un sitio de marketing") wrapping in four narrow columns at 640–900px container width: the stops wrap, but ticks stay aligned to the first text line.
2. Mobile (<640px container): the vertical axis runs the full height of the list, with the ticks beside each title.
3. Reduced motion: the axis and all four ticks are fully visible on load.
4. Screen readers: the list announces four items in small-to-large order, and the decorative "Small/Large" labels are hidden.
5. CTA still points to `#contact`.

---

### Task 1: Scale layout and copy

**Files:**
- Modify: `messages/en.json`, `messages/es.json` (the `pricing` object)
- Modify: `src/sections/Pricing/Pricing.tsx`
- Modify: `src/sections/Pricing/Pricing.module.css`
- Test: `tests/e2e/smoke.spec.ts`

**Interfaces:**
- Produces: `pricing` keys `eyebrow, heading, lead, scale_start, scale_end, z1..z4.{title,desc}, cta, note`. CSS classes `.scale`, `.stop`, `.tick`, `.ends` on the panel (Task 2 animates them).

- [ ] **Step 1: Write the failing e2e test** inside the per-locale `describe` in `smoke.spec.ts`:

```ts
test("pricing section shows a four-stop size scale and a contact CTA", async ({ page }) => {
  await page.goto(`/${locale}`);
  await expect(page.locator("#pricing h2")).toBeVisible();
  const stops = page.locator("#pricing ol > li");
  await expect(stops).toHaveCount(4);
  await expect(page.locator("#pricing a[href='#contact']")).toBeVisible();
});
```

- [ ] **Step 2: Run it and confirm it fails.** Run `npx playwright test -g "four-stop size scale"`. Expected: FAIL, because the count is 7 (4 factors + 3 steps).

- [ ] **Step 3: Replace the `pricing` copy** in both locale files with the spec table. `eyebrow` and `cta` stay as they are. Delete `heading_sub, panel_label, panel_meta, factors_label, f1–f4, process_label, s1–s3`.

- [ ] **Step 4: Rewrite the panel in `Pricing.tsx`.**
  - Heading: `t("heading")` only.
  - Panel children:
    - an `.ends` row with `scale_start` and `scale_end`, `aria-hidden="true"`;
    - `<ol className={styles.scale}>` over `const STOPS = ["z1","z2","z3","z4"] as const`. Each `<li className={styles.stop} style={{"--i": i}}>` contains `<span className={styles.tick} aria-hidden="true" />`, the title (`<span>`) and the desc (`<span>`);
    - the existing `.panelFoot` (Button + `.note`).
  - Delete `FACTORS`, `STEPS`, `panelHead` and `panelBody` markup. Keep `panelRef`, `useInView` and `data-inview`.

- [ ] **Step 5: Restyle the panel in `Pricing.module.css`.**
  - Delete the panelHead, factor, step and node rules.
  - `.scale` is a 4-column grid with a 1px `--graphite-500` axis drawn by `::before` along the top.
  - `.tick` is a 1×9px `--axial-bone` mark on the axis. On the first stop it becomes a 9×9px `--axial-voltage` square.
  - Titles use `--font-display` `--size-20` semibold in bone. Descriptions use `--size-14` in `--graphite-300`.
  - `.ends` uses the Mono 12 uppercase `--graphite-400` style, `justify-content: space-between`.
  - Below the 640px container query, `.scale` becomes a single column, the axis moves to the left edge (`::before` as a vertical line) and the ticks become horizontal.

- [ ] **Step 6: Run the checks.** Run `npm run check-i18n && npm run lint && npx playwright test -g "pricing|renders without JS errors|axe"`. Expected: all pass in both locales.

- [ ] **Step 7: Check it visually** in the preview at 1440px, 900px and 375px against Review Focus items 1, 2 and 4.

- [ ] **Step 8: Commit (only with the user's OK).**

```bash
git add messages/en.json messages/es.json src/sections/Pricing tests/e2e/smoke.spec.ts
git commit -m "Redesigns pricing around a project-size scale"
```

### Task 2: Axis draw-in motion

**Files:**
- Modify: `src/sections/Pricing/Pricing.module.css`

**Interfaces:**
- Consumes: `.scale`, `.stop`, `.tick`, `--i` and `.panel[data-inview]` from Task 1.

- [ ] **Step 1: Animate the axis and ticks.**
  - Before `data-inview`, `.scale::before` has `transform: scaleX(0)` (`scaleY(0)` in the vertical layout) with `transform-origin` at the start, and `.tick` has `opacity: 0`.
  - Under `.panel[data-inview]`, both reach their final state using `var(--duration-hero) var(--ease-axial)`.
  - The ticks transition with `transition-delay: calc(var(--i) * 120ms + 200ms)`.

- [ ] **Step 2: Disable it under reduced motion.** In `@media (prefers-reduced-motion: reduce)`, set `transition: none`. The component already sets `data-inview` when `reduced`, so the final state applies at once.

- [ ] **Step 3: Verify.** Re-run `npx playwright test -g "pricing"`. Then in the preview, scroll to the section with reduced motion off and on, and confirm Review Focus item 3.

- [ ] **Step 4: Commit (only with the user's OK).**

```bash
git add src/sections/Pricing/Pricing.module.css
git commit -m "Adds axis draw-in to pricing scale"
```
