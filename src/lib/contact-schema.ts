import { z } from "zod";

// Error messages are stable codes, not display text. The form maps each code to
// `contact.form.errors.<code>` in messages/*.json; the API returns the same codes.
export const CONTACT_ERROR_CODES = [
  "name_required",
  "name_too_long",
  "email_required",
  "email_invalid",
  "project_required",
  "message_too_short",
  "message_too_long",
  "bot_detected",
] as const;

export type ContactErrorCode = (typeof CONTACT_ERROR_CODES)[number];

const code = (value: ContactErrorCode) => value;

export const contactSchema = z.object({
  name: z.string().trim().min(1, code("name_required")).max(100, code("name_too_long")),
  email: z.string().trim().min(1, code("email_required")).email(code("email_invalid")),
  project: z.enum(["brand", "software", "both", "other"], {
    errorMap: () => ({ message: code("project_required") }),
  }),
  message: z.string().trim().min(10, code("message_too_short")).max(2000, code("message_too_long")),
  _hp: z.string().max(0, code("bot_detected")),
});

export type ContactPayload = z.infer<typeof contactSchema>;
