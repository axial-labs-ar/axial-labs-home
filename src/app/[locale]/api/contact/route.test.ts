import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const send = vi.fn();
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  project: "software",
  message: "We need a bilingual marketing site.",
  _hp: "",
};

function request(body: unknown) {
  return new NextRequest("http://localhost:3000/en/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json", host: "localhost:3000" },
    body: JSON.stringify(body),
  });
}

async function loadRoute(env: Record<string, string | undefined>) {
  vi.resetModules();
  for (const [key, value] of Object.entries(env)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  return import("./route");
}

const params = { params: Promise.resolve({ locale: "en" }) };
const ENV_KEYS = [
  "RESEND_API_KEY",
  "CONTACT_TO_EMAIL",
  "CONTACT_FROM_EMAIL",
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
];
const saved: Record<string, string | undefined> = {};

beforeEach(() => {
  for (const key of ENV_KEYS) saved[key] = process.env[key];
  send.mockReset().mockResolvedValue({ data: { id: "test" }, error: null });
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
  vi.restoreAllMocks();
});

describe("POST /api/contact", () => {
  it("returns 422 with error codes for an invalid payload", async () => {
    const { POST } = await loadRoute({
      RESEND_API_KEY: "re_test",
      CONTACT_TO_EMAIL: "inbox@example.com",
    });
    const res = await POST(request({ ...valid, email: "", message: "hi" }), params);
    expect(res.status).toBe(422);
    const body = await res.json();
    const codes = body.issues.map((i: { message: string }) => i.message);
    expect(codes).toEqual(expect.arrayContaining(["email_required", "message_too_short"]));
    expect(send).not.toHaveBeenCalled();
  });

  it("sends to CONTACT_TO_EMAIL from CONTACT_FROM_EMAIL", async () => {
    const { POST } = await loadRoute({
      RESEND_API_KEY: "re_test",
      CONTACT_TO_EMAIL: "inbox@example.com",
      CONTACT_FROM_EMAIL: "Axial Labs <hola@example.com>",
    });
    const res = await POST(request(valid), params);
    expect(res.status).toBe(200);
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "inbox@example.com",
        from: "Axial Labs <hola@example.com>",
        replyTo: "ada@example.com",
      })
    );
  });

  it("defaults the sender to Resend's test address", async () => {
    const { POST } = await loadRoute({
      RESEND_API_KEY: "re_test",
      CONTACT_TO_EMAIL: "inbox@example.com",
      CONTACT_FROM_EMAIL: undefined,
    });
    await POST(request(valid), params);
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({ from: "Axial Labs <onboarding@resend.dev>" })
    );
  });

  it("returns 500 and sends nothing when CONTACT_TO_EMAIL is missing", async () => {
    const { POST } = await loadRoute({ RESEND_API_KEY: "re_test", CONTACT_TO_EMAIL: undefined });
    const res = await POST(request(valid), params);
    expect(res.status).toBe(500);
    expect(send).not.toHaveBeenCalled();
  });
});
