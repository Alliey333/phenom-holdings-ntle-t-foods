import { notifyOwner } from "@lovable.dev/email-js";
import { createServerFn } from "@tanstack/react-start";

import { contactFormSchema } from "./contact";

export const submitContactForm = createServerFn({ method: "POST" })
  .inputValidator((payload) => contactFormSchema.parse(payload))
  .handler(async ({ data }) => {
    if (data.trap.trim().length > 0) return { ok: true as const };

    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_submissions").insert({
      id,
      name: data.name,
      email: data.email,
      message: data.message,
    });

    if (error) return { ok: false as const };

    await notifyOwner(
      {
        subject: "New website enquiry — PHENOM HOLDINGS NTLE T FOODS",
        text: `Name: ${data.name}\nEmail: ${data.email}\n\n${data.message}`,
        replyTo: data.email,
      },
      {
        apiKey: process.env["LOVABLE_API_KEY"],
        idempotencyKey: `phenom-contact-${id}`,
      },
    );

    return { ok: true as const };
  });