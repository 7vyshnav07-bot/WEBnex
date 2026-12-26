import { z } from "zod";

const email = z.string().trim().email().max(254).transform((value) => value.toLowerCase());
const name = z.string().trim().min(2).max(100);
const optionalUrl = z.string().trim().max(500).refine((value) => {
  if (!value) return true;
  try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "http:"; } catch { return false; }
}, "Enter a valid http or https URL.").optional().or(z.literal(""));

export const contactMessageSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("contact"),
    name,
    email,
    message: z.string().trim().min(5).max(3000),
    website: z.string().max(0).optional(),
  }),
  z.object({
    kind: z.literal("quote"),
    name,
    email,
    businessName: z.string().trim().min(2).max(120),
    phone: z.string().trim().min(7).max(30).regex(/^[+()\d\s.-]+$/),
    category: z.string().trim().min(2).max(80),
    websiteType: z.string().trim().min(2).max(80),
    pages: z.array(z.string().trim().min(1).max(60)).max(15),
    description: z.string().trim().min(20).max(3000),
    features: z.array(z.string().trim().min(1).max(80)).max(20),
    budget: z.string().trim().min(1).max(60),
    timeline: z.string().trim().min(1).max(60),
    existingWebsite: optionalUrl,
    references: z.string().trim().max(1000).optional().or(z.literal("")),
    additionalDetails: z.string().trim().max(3000).optional().or(z.literal("")),
    contactMethod: z.enum(["Email", "WhatsApp", "Phone"]),
    website: z.string().max(0).optional(),
  }),
]);

export type ContactMessage = z.infer<typeof contactMessageSchema>;


