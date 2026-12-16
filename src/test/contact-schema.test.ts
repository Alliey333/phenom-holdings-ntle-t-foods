import { describe, expect, it } from "vitest";

import { contactFormSchema } from "@/lib/contact";

describe("contact form validation", () => {
  it("trims names and accepts a valid enquiry", () => {
    const result = contactFormSchema.safeParse({
      name: "  Sam Lee  ",
      email: "sam@example.com",
      message: "Could you share today's menu?",
      trap: "",
    });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.name).toBe("Sam Lee");
  });

  it("rejects malformed email addresses", () => {
    const result = contactFormSchema.safeParse({
      name: "Sam Lee",
      email: "not-an-email",
      message: "Could you share today's menu?",
      trap: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects messages longer than 1,000 characters", () => {
    const result = contactFormSchema.safeParse({
      name: "Sam Lee",
      email: "sam@example.com",
      message: "x".repeat(1001),
      trap: "",
    });

    expect(result.success).toBe(false);
  });
});