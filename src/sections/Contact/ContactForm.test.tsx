import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import en from "../../../messages/en.json";
import es from "../../../messages/es.json";
import { ContactForm } from "./ContactForm";

const messages = { en, es } as const;

function renderForm(locale: "en" | "es") {
  return render(
    <NextIntlClientProvider locale={locale} messages={messages[locale]}>
      <ContactForm locale={locale} />
    </NextIntlClientProvider>
  );
}

function submit() {
  const button = screen.getByRole("button");
  const form = button.closest("form");
  if (!form) throw new Error("form not found");
  fireEvent.submit(form);
}

afterEach(() => vi.restoreAllMocks());

describe.each(["en", "es"] as const)("ContactForm errors (%s)", (locale) => {
  const errors = messages[locale].contact.form.errors;

  it("shows a translated message for each empty required field", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    renderForm(locale);
    submit();

    expect(screen.getByText(errors.name_required)).toBeInTheDocument();
    expect(screen.getByText(errors.email_required)).toBeInTheDocument();
    expect(screen.getByText(errors.project_required)).toBeInTheDocument();
    expect(screen.getByText(errors.message_too_short)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("links each error to its field", () => {
    renderForm(locale);
    submit();
    const name = document.getElementById("cf-name");
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAttribute("aria-describedby", "cf-name-error");
    expect(document.getElementById("cf-name-error")).toHaveTextContent(errors.name_required);
  });

  it("never shows a raw error code or translation key", () => {
    renderForm(locale);
    submit();
    const alerts = screen.getAllByRole("alert");
    expect(alerts.length).toBeGreaterThan(0);
    for (const alert of alerts) {
      expect(alert.textContent).not.toMatch(/errors\.|_/);
    }
  });

  it.each([
    ["name", "cf-name", "a".repeat(101), "name_too_long"],
    ["email", "cf-email", "ada@", "email_invalid"],
    ["message", "cf-message", "a".repeat(2001), "message_too_long"],
  ] as const)("shows the translated %s error for an invalid value", (_field, id, value, code) => {
    renderForm(locale);
    fireEvent.change(document.getElementById(id) as HTMLInputElement, { target: { value } });
    submit();
    expect(document.getElementById(`${id}-error`)).toHaveTextContent(errors[code]);
  });

  it("clears a field's error once it is fixed", () => {
    renderForm(locale);
    submit();
    fireEvent.change(document.getElementById("cf-name") as HTMLInputElement, {
      target: { value: "Ada" },
    });
    submit();
    expect(screen.queryByText(errors.name_required)).not.toBeInTheDocument();
    expect(screen.getByText(errors.email_required)).toBeInTheDocument();
  });
});
