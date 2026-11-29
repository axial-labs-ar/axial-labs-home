# Spec: translated contact form errors

Status: **Approved 2026-11-29**
Branch: `feat/contact-form-i18n-errors`

## Problem

The contact form's field errors come straight from the Zod schema as English strings ("required", "invalid email", "too short"). Visitors on `/es` see English, which breaks the repo's i18n rule that every user-visible string lives in `messages/*.json`. The messages are also vague and don't match the voice guide ("Error states: calm, specific, useful").

The API route also hard-codes the recipient address and uses Resend's test sender.

## Goals

1. Every field error is shown in the page's language, with a message specific to what's wrong.
2. The schema returns stable error **codes**, not display text. The form maps codes to translations; the API returns the same codes.
3. Sender and recipient addresses come from environment variables, not code.
4. Tests cover the schema, the form's error display in both locales, and the route.

## Non-goals

- Fixing the origin check (see Follow-ups).
- Making the form work without JavaScript.
- An auto-reply email to the sender.
- Verifying axiallabs.com in Resend or changing the sender domain.
- Any visual change to the form.

## Error codes and copy

| Field | Condition | Code | English | Spanish |
|---|---|---|---|---|
| name | empty or only spaces | `name_required` | Add your name. | Escribe tu nombre. |
| name | over 100 characters | `name_too_long` | Keep your name under 100 characters. | Tu nombre debe tener menos de 100 caracteres. |
| email | empty | `email_required` | Add your email so we can reply. | Escribe tu email para que podamos responderte. |
| email | not a valid address | `email_invalid` | That email doesn't look right. Use the format name@domain.com. | Ese email no parece válido. Usa el formato nombre@dominio.com. |
| project | nothing selected | `project_required` | Pick a project type. | Elige un tipo de proyecto. |
| message | under 10 characters | `message_too_short` | Add a bit more. The brief needs at least 10 characters. | Agrega un poco más. El brief necesita al menos 10 caracteres. |
| message | over 2,000 characters | `message_too_long` | Keep the brief under 2,000 characters. | El brief debe tener menos de 2.000 caracteres. |
| _hp (honeypot) | filled in | `bot_detected` | Not shown to users. The client refuses to send, and the API returns 422. | — |

Copy follows `brand/branding/03-voice-tone.md`: declarative, no exclamation marks, no forbidden vocabulary, "tú" in Spanish to match the existing strings. **The Spanish was written by Claude, not machine-translated, but needs a native read before merge** (the repo rule says Spanish is hand-written).

Strings live under `contact.form.errors.<code>` in both `messages/en.json` and `messages/es.json`.

## Behavior changes

- `name`, `email` and `message` are trimmed before validation, so a name of only spaces now counts as empty. Trimmed values are what gets emailed.
- An empty email shows `email_required` instead of the "invalid" message.
- The 422 response body keeps its shape (`{ error, issues }`); each issue's `message` is now a code from the table.

## Configuration

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `CONTACT_TO_EMAIL` | Yes, when `RESEND_API_KEY` is set | none | Where briefs are delivered |
| `CONTACT_FROM_EMAIL` | No | `Axial Labs <onboarding@resend.dev>` | Sender. Change once axiallabs.com is verified in Resend |

If `RESEND_API_KEY` is set but `CONTACT_TO_EMAIL` is missing, the route logs a configuration error and returns 500, so a misconfigured deploy fails loudly instead of sending nowhere. Both variable names are added to `.env.local.example`.

**Rollout:** set `CONTACT_TO_EMAIL` in Vercel (Production and Preview) **before merging**, or the live form starts returning errors.

## Acceptance criteria

1. On `/es`, submitting the empty form shows the four Spanish "required" messages, each linked to its field (`aria-invalid`, `aria-describedby`), with no English text.
2. On `/en`, the same shows the English messages.
3. Each condition in the table produces its code in the schema, and its message in the form.
4. Fixing a field and resubmitting clears that field's error.
5. The API returns 422 with codes for invalid payloads, sends to `CONTACT_TO_EMAIL` from `CONTACT_FROM_EMAIL` for valid ones, and returns 500 when `CONTACT_TO_EMAIL` is missing with Resend configured.
6. `check-i18n` passes (every code has an `en` and `es` string).
7. Existing gates still pass: lint, unit tests, e2e smoke and a11y on both locales, zero hex literals.

## Tests

- **Unit (Vitest):** schema codes for every row; route behavior with Resend mocked (422 codes, recipient and sender from env, 500 on missing recipient).
- **Component (Vitest + Testing Library):** empty submit in `es` and `en` renders the right translated messages and ARIA attributes; fixing a field clears its error.
- **E2E (Playwright, both locales):** empty submit shows translated errors; a valid submit with the API intercepted shows the success message. No real emails are sent from tests.

## Setup needed

- Add `vitest.config.ts` (jsdom, `@/` alias, setup file). The repo has Vitest installed but no config or test files yet.
- Install dependencies with `npm ci` (the repo uses npm, not pnpm).

## Notes found while reading the code (not in scope)

- `playwright.config.ts` waits on port 3001, but `npm run dev` starts on 3000. E2E may hang until this is fixed. If so, this branch fixes the config, since the new e2e tests depend on it.

## Follow-ups (recommended, separate PRs)

1. **Origin check bypass (security).** `origin.includes(host)` accepts `https://axiallabs.com.attacker.net`. Compare the exact origin against an allow-list.
2. Make the form work without JavaScript.
3. Verify axiallabs.com in Resend and set `CONTACT_FROM_EMAIL`.
