export const NEWSLETTER_EMAIL_MAX = 254;

export type NewsletterValidation =
  { ok: true; value: { email: string } } | { ok: false; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeNewsletterEmail(value: string): string {
  return value.trim().toLowerCase();
}

/** Shared by the footer form and the API route so both enforce the same rules. */
export function validateNewsletterEmail(value: string): NewsletterValidation {
  const email = normalizeNewsletterEmail(value);
  if (!email) {
    return { ok: false, error: "Enter your email address." };
  }
  if (email.length > NEWSLETTER_EMAIL_MAX) {
    return { ok: false, error: "That email address is too long." };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  return { ok: true, value: { email } };
}
