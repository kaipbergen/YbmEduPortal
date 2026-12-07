import { test } from "node:test";
import assert from "node:assert/strict";
import { enquirySchema } from "./validation";

test("enquirySchema accepts a fully filled out, valid enquiry", () => {
  const result = enquirySchema.safeParse({
    name: "Jane Doe",
    email: "Jane@Example.com",
    subject: "Course question",
    message: "Do you offer evening classes?",
  });
  assert.equal(result.success, true);
  if (result.success) {
    // Email is normalized the same way registerSchema/loginSchema normalize it.
    assert.equal(result.data.email, "jane@example.com");
  }
});

test("enquirySchema rejects an all-empty submission", () => {
  // Regression test: insertEnquirySchema (derived straight from the Drizzle
  // table) only required non-null `text` columns, so "" passed for every
  // field and the contact form/endpoint silently accepted blank submissions.
  const result = enquirySchema.safeParse({ name: "", email: "", subject: "", message: "" });
  assert.equal(result.success, false);
});

test("enquirySchema rejects a malformed email", () => {
  const result = enquirySchema.safeParse({
    name: "Jane Doe",
    email: "not-an-email",
    subject: "Course question",
    message: "Do you offer evening classes?",
  });
  assert.equal(result.success, false);
});

test("enquirySchema rejects whitespace-only required fields", () => {
  const result = enquirySchema.safeParse({
    name: "   ",
    email: "jane@example.com",
    subject: "Course question",
    message: "Do you offer evening classes?",
  });
  assert.equal(result.success, false);
});
