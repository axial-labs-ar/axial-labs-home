import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import es from "../../messages/es.json";
import { CONTACT_ERROR_CODES, type ContactErrorCode, contactSchema } from "./contact-schema";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  project: "software",
  message: "We need a bilingual marketing site.",
  _hp: "",
};

function codesFor(input: Record<string, unknown>): Record<string, ContactErrorCode> {
  const result = contactSchema.safeParse(input);
  if (result.success) return {};
  const codes: Record<string, ContactErrorCode> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0]);
    if (!codes[key]) codes[key] = issue.message as ContactErrorCode;
  }
  return codes;
}

describe("contactSchema error codes", () => {
  it("accepts a valid payload and trims text fields", () => {
    const result = contactSchema.safeParse({
      ...valid,
      name: "  Ada  ",
      email: " ada@example.com ",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Ada");
      expect(result.data.email).toBe("ada@example.com");
    }
  });

  it.each([
    ["name empty", { name: "" }, "name", "name_required"],
    ["name only spaces", { name: "   " }, "name", "name_required"],
    ["name too long", { name: "a".repeat(101) }, "name", "name_too_long"],
    ["email empty", { email: "" }, "email", "email_required"],
    ["email invalid", { email: "ada@" }, "email", "email_invalid"],
    ["project missing", { project: "" }, "project", "project_required"],
    ["project unknown", { project: "logo" }, "project", "project_required"],
    ["message too short", { message: "short" }, "message", "message_too_short"],
    ["message too long", { message: "a".repeat(2001) }, "message", "message_too_long"],
    ["honeypot filled", { _hp: "spam" }, "_hp", "bot_detected"],
  ])("%s", (_label, override, field, code) => {
    expect(codesFor({ ...valid, ...override })[field]).toBe(code);
  });
});

describe("error code translations", () => {
  // bot_detected is never shown to users, so it has no translation.
  const userFacing = CONTACT_ERROR_CODES.filter((c) => c !== "bot_detected");

  it.each(userFacing)("%s has an English and a Spanish message", (c) => {
    expect(en.contact.form.errors).toHaveProperty(c);
    expect(es.contact.form.errors).toHaveProperty(c);
  });
});
