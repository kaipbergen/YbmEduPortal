// server/validation.ts
import { z } from "zod";

// Shared between /register and /login so both endpoints reject obviously
// malformed emails before ever touching the database.
const emailSchema = z
  .string({ required_error: "Email is required" })
  .trim()
  .toLowerCase()
  .email("Enter a valid email address");

export const registerSchema = z.object({
  email: emailSchema,
  password: z
    .string({ required_error: "Password is required" })
    .min(8, "Password must be at least 8 characters long"),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ required_error: "Password is required" }).min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

/**
 * Parses a route param that is expected to be a database serial id (a
 * positive integer, no decimals/signs/whitespace). Returns null instead of
 * throwing so callers can turn an invalid id into a clean 400 response
 * rather than letting `Number(req.params.id)` silently become NaN and fall
 * through to a query that matches nothing (or, for some drivers, errors out
 * as a 500).
 */
export function parsePositiveIntParam(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}
