import { z } from "zod";

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please enter your name.")
    .max(100, "Name must be 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(255, "Email must be 255 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(10, "Please add a little more detail (at least 10 characters).")
    .max(1000, "Message must be 1,000 characters or fewer."),
  trap: z.string().max(120).default(""),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;