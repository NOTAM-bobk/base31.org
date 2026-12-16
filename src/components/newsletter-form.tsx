import { AlertCircle, CheckCircle2, Loader2, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { NEWSLETTER_EMAIL_MAX, validateNewsletterEmail } from "@/lib/newsletter-rules";
import { cn } from "@/lib/utils";

type FormStatus = "idle" | "submitting" | "success" | "error";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "submitting") return;
    const validation = validateNewsletterEmail(email);
    if (!validation.ok) {
      setStatus("error");
      setMessage(validation.error);
      return;
    }
    setStatus("submitting");
    setMessage("");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(validation.value),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok || !isRecord(payload) || payload["ok"] !== true) {
        const error =
          isRecord(payload) && typeof payload["error"] === "string"
            ? payload["error"]
            : "Could not save your email right now.";
        throw new Error(error);
      }
      setStatus("success");
      setMessage(
        payload["alreadySubscribed"] === true
          ? "You're already on the list."
          : "You're on the list. Watch your inbox.",
      );
      setEmail("");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Could not save your email right now.");
    }
  };

  const submitting = status === "submitting";

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Mail
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.9}
            aria-hidden="true"
          />
          <input
            id="newsletter-email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (status === "error" || status === "success") {
                setStatus("idle");
                setMessage("");
              }
            }}
            maxLength={NEWSLETTER_EMAIL_MAX}
            placeholder="you@example.com"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={status === "error"}
            aria-describedby="newsletter-status"
            className="h-12 w-full rounded-full border border-input bg-background pl-11 pr-4 text-sm font-medium text-foreground outline-none transition-[border-color,box-shadow] duration-200 placeholder:font-normal placeholder:text-muted-foreground/75 focus:border-brand focus:ring-4 focus:ring-brand/10 aria-[invalid=true]:border-rose-500/70"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-[opacity,transform,scale] duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60 motion-safe:active:scale-95"
        >
          {submitting ? (
            <Loader2
              className="size-4 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          ) : (
            <Mail className="size-4" strokeWidth={2} aria-hidden="true" />
          )}
          {submitting ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      <p
        id="newsletter-status"
        role={status === "error" ? "alert" : "status"}
        aria-live="polite"
        className={cn(
          "mt-2 flex min-h-5 items-center gap-1.5 text-xs",
          status === "error"
            ? "font-medium text-rose-600 dark:text-rose-400"
            : status === "success"
              ? "font-medium text-emerald-700 dark:text-emerald-300"
              : "text-muted-foreground",
        )}
      >
        {status === "success" ? (
          <CheckCircle2 className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
        ) : null}
        {status === "error" ? (
          <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
        ) : null}
        {message || "No spam. Unsubscribe anytime."}
      </p>
    </form>
  );
}

export default NewsletterForm;
