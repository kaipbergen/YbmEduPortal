// shared/validation.ts
//
// Validation shared by the client (contact form) and server (POST
// /api/enquiries) so both reject the same invalid input the same way.
import { z } from "zod";

const requiredText = (field: string) =>
  z
    .string({ required_error: `${field} is required` })
    .trim()
    .min(1, `${field} is required`);

// insertEnquirySchema (derived from the Drizzle table, see shared/schema.ts)
// only knows the columns are non-null `text`, so it accepts "" for every
// field and any string, valid or not, as the email. This schema adds the
// actual validation the contact form and endpoint need.
export const enquirySchema = z.object({
  name: requiredText("Name"),
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Enter a valid email address"),
  subject: requiredText("Subject"),
  message: requiredText("Message"),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
