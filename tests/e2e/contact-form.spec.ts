import { type Page, expect, test } from "@playwright/test";
import en from "../../messages/en.json";
import es from "../../messages/es.json";

const messages = { en, es } as const;

// Before React hydrates, the form falls back to a native POST. Keep reloading and
// submitting the empty form until client-side validation answers, which proves the
// form is hydrated. A native POST of the empty form is rejected by the API (no email).
async function openHydratedForm(page: Page, locale: "en" | "es") {
  const form = messages[locale].contact.form;
  await expect(async () => {
    await page.goto(`/${locale}#contact`);
    await page.getByRole("button", { name: form.submit }).click();
    await expect(page.getByText(form.errors.name_required)).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 30_000 });
}

for (const locale of ["en", "es"] as const) {
  const form = messages[locale].contact.form;

  test.describe(`/${locale} contact form`, () => {
    test("empty submit shows translated errors", async ({ page }) => {
      await openHydratedForm(page, locale);

      await expect(page.getByText(form.errors.name_required)).toBeVisible();
      await expect(page.getByText(form.errors.email_required)).toBeVisible();
      await expect(page.getByText(form.errors.project_required)).toBeVisible();
      await expect(page.getByText(form.errors.message_too_short)).toBeVisible();
      await expect(page.getByLabel(form.name_label, { exact: true })).toHaveAttribute(
        "aria-invalid",
        "true"
      );
    });

    test("valid submit shows the success message", async ({ page }) => {
      await openHydratedForm(page, locale);

      let posted: unknown;
      await page.route(`**/${locale}/api/contact`, async (route) => {
        posted = route.request().postDataJSON();
        await route.fulfill({ status: 200, json: { ok: true } });
      });

      await page.getByLabel(form.name_label, { exact: true }).fill("Ada Lovelace");
      await page.getByLabel(form.email_label, { exact: true }).fill("ada@example.com");
      await page.getByLabel(form.project_label, { exact: true }).selectOption("software");
      await page
        .getByLabel(form.message_label, { exact: true })
        .fill("We need a bilingual marketing site.");
      await page.getByRole("button", { name: form.submit }).click();

      await expect(page.getByText(form.success)).toBeVisible();
      expect(posted).toMatchObject({ email: "ada@example.com", project: "software" });
    });
  });
}
