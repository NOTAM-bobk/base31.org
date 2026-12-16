import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Info,
  Link2,
  Sparkles,
} from "lucide-react";
import { useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { categoryVisuals } from "@/components/category-visuals";
import { SiteCard } from "@/components/site-card";
import { categories, getCategory, type CategorySlug } from "@/data/categories";
import type { DirectorySite } from "@/data/rank";
import {
  addSubmission,
  findListedSite,
  useDirectory,
  type UserSubmission,
} from "@/lib/directory-store";
import {
  normalizeSubmissionUrl,
  SITE_DESCRIPTION_MAX,
  SITE_NAME_MAX,
  titleFromHost,
  validateSiteDescription,
  validateSiteName,
} from "@/lib/site-url";
import { cn } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const STEPS = [
  { id: "link", label: "Link", title: "Start with your link" },
  { id: "details", label: "Details", title: "Tell people what it is" },
  { id: "review", label: "Review", title: "One last look" },
] as const;

type FieldErrors = {
  url?: string;
  name?: string;
  description?: string;
  category?: string;
};

const SPARKS = [
  { x: -58, y: -42, color: "bg-amber-400" },
  { x: 54, y: -50, color: "bg-sky-400" },
  { x: 72, y: 8, color: "bg-emerald-400" },
  { x: -72, y: 12, color: "bg-fuchsia-400" },
  { x: 34, y: 54, color: "bg-brand" },
  { x: -40, y: 50, color: "bg-rose-400" },
] as const;

function scrollToTop(reduced: boolean | null) {
  if (typeof window === "undefined") return;
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
}

function SubmitHeader() {
  return (
    <div className="flex items-center justify-between gap-4">
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        <img src="/icon.svg" alt="" className="size-7 rounded-[8px]" />
        <span className="font-display text-lg font-semibold tracking-[-0.035em] text-foreground">
          Newbase
        </span>
      </Link>
      <Link
        to="/"
        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-sm font-medium text-muted-foreground transition-colors hover:border-foreground/15 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <ArrowLeft className="size-4" strokeWidth={1.9} aria-hidden="true" />
        Back to directory
      </Link>
    </div>
  );
}

function Stepper({ current, onGoBack }: { current: number; onGoBack: (index: number) => void }) {
  return (
    <div aria-label="Submission progress">
      <ol className="flex items-center">
        {STEPS.map((item, index) => {
          const isComplete = index < current;
          const isCurrent = index === current;
          return (
            <li
              key={item.id}
              className={cn("flex min-w-0 items-center", index < STEPS.length - 1 && "flex-1")}
            >
              <button
                type="button"
                onClick={() => {
                  if (isComplete) onGoBack(index);
                }}
                disabled={!isComplete}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "flex min-w-0 items-center gap-2.5 rounded-full text-left outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 focus-visible:ring-offset-background",
                  isComplete ? "cursor-pointer" : "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-[background-color,border-color,color,box-shadow] duration-200",
                    isComplete &&
                      "border-brand bg-brand text-brand-foreground shadow-[0_8px_18px_-10px_var(--brand)]",
                    isCurrent && "border-brand bg-card text-brand ring-4 ring-brand/10",
                    !isComplete && !isCurrent && "border-border bg-card text-muted-foreground",
                  )}
                >
                  {isComplete ? (
                    <Check className="size-3.5" strokeWidth={2.8} aria-hidden="true" />
                  ) : (
                    index + 1
                  )}
                </span>
                <span
                  className={cn(
                    "hidden truncate text-sm font-medium sm:inline",
                    isCurrent ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {item.label}
                </span>
              </button>
              {index < STEPS.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "mx-2.5 h-px min-w-4 flex-1 transition-colors duration-300 sm:mx-4",
                    isComplete ? "bg-brand/50" : "bg-border",
                  )}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-xs font-medium text-muted-foreground sm:hidden">
        Step {current + 1} of {STEPS.length}: {STEPS[current]?.title ?? ""}
      </p>
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string | undefined }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="mt-2 flex items-start gap-1.5 text-sm text-rose-600 dark:text-rose-400"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

function StepActions({
  onBack,
  backLabel = "Back",
  nextLabel,
  nextIcon,
}: {
  onBack?: () => void;
  backLabel?: string;
  nextLabel: string;
  nextIcon?: "arrow" | "publish";
}) {
  return (
    <div className="mt-7 flex flex-col-reverse items-stretch gap-3 border-t border-border/70 pt-6 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-12 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          <ArrowLeft className="size-4" strokeWidth={1.9} aria-hidden="true" />
          {backLabel}
        </button>
      ) : (
        <span className="hidden min-[420px]:block" />
      )}
      <button
        type="submit"
        className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-brand-foreground shadow-[0_14px_28px_-14px_var(--brand)] transition-[background-color,transform,scale,box-shadow] duration-200 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-safe:active:scale-[0.98]"
      >
        {nextLabel}
        {nextIcon === "publish" ? (
          <Sparkles className="size-4" strokeWidth={2} aria-hidden="true" />
        ) : (
          <ArrowRight
            className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
            strokeWidth={2.1}
            aria-hidden="true"
          />
        )}
      </button>
    </div>
  );
}

function ReviewRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 px-4 py-3.5 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-4 sm:px-5">
      <dt className="text-xs font-medium text-muted-foreground sm:pt-0.5">{label}</dt>
      <dd className="min-w-0 text-sm leading-relaxed text-foreground">{children}</dd>
    </div>
  );
}

function SuccessView({
  submission,
  onReset,
  reducedMotion,
}: {
  submission: UserSubmission;
  onReset: () => void;
  reducedMotion: boolean | null;
}) {
  const category = getCategory(submission.category);
  const site: DirectorySite = {
    name: submission.name,
    url: submission.url,
    description: submission.description,
    category: submission.category,
    submittedAt: submission.createdAt,
    isUserSubmitted: true,
  };

  return (
    <main className="mx-auto max-w-6xl px-6 pb-20 pt-8 sm:px-10 sm:pt-10">
      <SubmitHeader />
      <motion.section
        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="mx-auto mt-12 max-w-3xl text-center sm:mt-16"
      >
        <div className="relative mx-auto flex size-20 items-center justify-center">
          {!reducedMotion
            ? SPARKS.map((spark, index) => (
                <motion.span
                  key={index}
                  aria-hidden="true"
                  initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
                  animate={{
                    opacity: [0, 1, 0],
                    x: spark.x,
                    y: spark.y,
                    scale: [0.4, 1, 0.5],
                  }}
                  transition={{ duration: 0.95, delay: 0.1 + index * 0.045, ease: EASE }}
                  className={cn(
                    "absolute left-1/2 top-1/2 -ml-1 -mt-1 size-2.5 rounded-[3px]",
                    spark.color,
                  )}
                />
              ))
            : null}
          <motion.div
            initial={reducedMotion ? false : { scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 20, delay: 0.05 }}
            className="relative flex size-20 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_20px_40px_-18px_rgba(16,185,129,0.7)]"
          >
            <Check className="size-9" strokeWidth={2.6} aria-hidden="true" />
          </motion.div>
        </div>

        <p className="mt-6 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          Published to Newbase
        </p>
        <h1 className="mt-2 text-balance font-display text-4xl font-semibold leading-[0.96] tracking-[-0.05em] text-foreground sm:text-5xl">
          Your site is in the directory.
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
          {submission.name} now sits at the top of Discover, in {category?.name ?? "its collection"}
          , and on Rank. It is live for every visitor.
        </p>

        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-[opacity,transform,scale] duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:active:scale-95"
          >
            View on Discover
            <ArrowUpRight
              className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
              strokeWidth={2}
              aria-hidden="true"
            />
          </Link>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-12 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Submit another site
          </button>
        </div>

        <div className="mx-auto mt-12 max-w-sm rounded-[28px] border border-border/80 bg-gradient-to-b from-brand-soft/70 via-muted/30 to-background p-4 text-left sm:p-5">
          <p className="mb-4 text-sm font-medium text-muted-foreground">Your new card</p>
          <SiteCard site={site} />
        </div>
      </motion.section>
    </main>
  );
}

export function SubmitContent() {
  const reducedMotion = useReducedMotion();
  const { submissions } = useDirectory();

  const [step, setStep] = useState(0);
  const [urlInput, setUrlInput] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<CategorySlug | "">("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [publishError, setPublishError] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState<UserSubmission | null>(null);

  const urlRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const normalized = normalizeSubmissionUrl(urlInput);
  const host = normalized.ok ? normalized.host : "";
  const normalizedUrl = normalized.ok ? normalized.url : "";
  const duplicate = normalizedUrl ? findListedSite(normalizedUrl, submissions) : undefined;

  const previewSite = useMemo<DirectorySite>(() => {
    const previewName = name.trim() || (host ? titleFromHost(host) : "Your site");
    return {
      name: previewName,
      url: normalizedUrl && !duplicate ? normalizedUrl : "",
      description:
        description.trim() ||
        "Your site's story will appear here. Tell people what makes it worth a click.",
      ...(category ? { category } : {}),
      isUserSubmitted: true,
    };
  }, [category, description, duplicate, host, name, normalizedUrl]);

  const selectedCategory = category ? getCategory(category) : undefined;
  const previewKey = normalizedUrl && !duplicate ? normalizedUrl : "preview-placeholder";

  const clearError = (field: keyof FieldErrors) => {
    setErrors((current) => {
      if (current[field] === undefined) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const goToStep = (next: number) => {
    setErrors({});
    setPublishError("");
    setStep(next);
    scrollToTop(reducedMotion);
  };

  const handleLinkSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = normalizeSubmissionUrl(urlInput);
    if (!result.ok) {
      setErrors({ url: result.error });
      urlRef.current?.focus();
      return;
    }

    const existing = findListedSite(result.url, submissions);
    if (existing) {
      setErrors({ url: `${existing.name} is already on Newbase. Try another address.` });
      urlRef.current?.focus();
      return;
    }

    const previousSuggested = host ? titleFromHost(host) : "";
    setUrlInput(result.url);
    if (!name.trim() || name === previousSuggested) {
      setName(titleFromHost(result.host));
    }
    goToStep(1);
  };

  const handleDetailsSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nameError = validateSiteName(name);
    const descriptionError = validateSiteDescription(description);
    const nextErrors: FieldErrors = {};
    if (nameError) nextErrors.name = nameError;
    if (descriptionError) nextErrors.description = descriptionError;
    if (!category) nextErrors.category = "Pick the collection that fits best.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      if (nameError) nameRef.current?.focus();
      else if (descriptionError) descriptionRef.current?.focus();
      return;
    }

    goToStep(2);
  };

  const handlePublish = async () => {
    if (publishing) return;
    if (!category) {
      setErrors({ category: "Pick the collection that fits best." });
      setStep(1);
      return;
    }

    setPublishing(true);
    setPublishError("");
    const result = await addSubmission({ name, url: urlInput, description, category });
    setPublishing(false);
    if (!result.ok) {
      setPublishError(result.error);
      return;
    }

    setPublished(result.submission);
    scrollToTop(reducedMotion);
  };

  const resetFlow = () => {
    setPublished(null);
    setStep(0);
    setUrlInput("");
    setName("");
    setDescription("");
    setCategory("");
    setErrors({});
    setPublishError("");
    scrollToTop(reducedMotion);
  };

  if (published) {
    return <SuccessView submission={published} onReset={resetFlow} reducedMotion={reducedMotion} />;
  }

  const stepMotion = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.25, ease: EASE },
      };

  return (
    <main className="mx-auto max-w-6xl px-6 pb-20 pt-8 sm:px-10 sm:pt-10">
      <SubmitHeader />

      <div className="mt-10 max-w-2xl sm:mt-12">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-border/70 bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
          <Sparkles className="size-3.5" strokeWidth={2} aria-hidden="true" />
          Free to list
        </span>
        <h1 className="mt-4 text-balance font-display text-4xl font-semibold leading-[0.96] tracking-[-0.05em] text-foreground sm:text-6xl">
          Put your site on the map.
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
          Paste the link, tell us what it is, and check the card before it goes live. Three short
          steps, one nice listing.
        </p>
      </div>

      <div className="mt-9 grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start xl:gap-12">
        <section aria-label="Submit a site" className="min-w-0">
          <Stepper current={step} onGoBack={goToStep} />

          <div className="mt-4 rounded-[28px] border border-border bg-card p-5 shadow-[0_1px_0_0_rgba(255,255,255,0.8)_inset,0_24px_60px_-46px_rgba(21,19,30,0.55)] sm:mt-5 sm:p-7">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step} {...stepMotion}>
                {step === 0 ? (
                  <form onSubmit={handleLinkSubmit} noValidate>
                    <p className="text-xs font-semibold text-brand">Step 1 of 3</p>
                    <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
                      Start with your link.
                    </h2>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                      Paste your public site address. We&apos;ll use it for the card and send people
                      straight to you.
                    </p>

                    <div className="mt-6">
                      <div className="flex items-center justify-between gap-3">
                        <label htmlFor="site-url" className="text-sm font-semibold text-foreground">
                          Site address
                        </label>
                        <span className="text-xs text-muted-foreground">https:// or http://</span>
                      </div>
                      <div className="relative mt-2">
                        <Link2
                          className={cn(
                            "pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2",
                            errors.url ? "text-rose-500" : "text-muted-foreground",
                          )}
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                        <input
                          ref={urlRef}
                          id="site-url"
                          name="url"
                          type="text"
                          inputMode="url"
                          autoComplete="url"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          placeholder="https://your-site.com"
                          value={urlInput}
                          onChange={(event) => {
                            setUrlInput(event.target.value);
                            clearError("url");
                          }}
                          aria-invalid={Boolean(errors.url)}
                          aria-describedby={errors.url ? "site-url-error" : "site-url-help"}
                          autoFocus
                          className={cn(
                            "h-14 w-full rounded-2xl border bg-background pl-12 pr-4 text-base font-medium text-foreground placeholder:font-normal placeholder:text-muted-foreground/70 transition-[border-color,box-shadow] duration-200 focus:outline-none",
                            errors.url
                              ? "border-rose-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10"
                              : "border-input focus:border-brand focus:ring-4 focus:ring-brand/10",
                          )}
                        />
                      </div>
                      {errors.url ? (
                        <FieldError id="site-url-error" message={errors.url} />
                      ) : (
                        <p
                          id="site-url-help"
                          className="mt-2.5 text-xs leading-relaxed text-muted-foreground"
                        >
                          Use the page you want people to land on. We pull the domain and favicon
                          from it automatically.
                        </p>
                      )}
                      {host && !errors.url && !duplicate ? (
                        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          <Check className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
                          Ready to use {host}
                        </p>
                      ) : null}
                    </div>

                    <StepActions nextLabel="Continue to details" />
                  </form>
                ) : null}

                {step === 1 ? (
                  <form onSubmit={handleDetailsSubmit} noValidate>
                    <p className="text-xs font-semibold text-brand">Step 2 of 3</p>
                    <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
                      Tell people what it is.
                    </h2>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                      A clear name and a short description do most of the work. Pick the collection
                      that fits best.
                    </p>

                    <div className="mt-6 space-y-5">
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <label
                            htmlFor="site-name"
                            className="text-sm font-semibold text-foreground"
                          >
                            Site name
                          </label>
                          <span className="text-xs tabular-nums text-muted-foreground">
                            {name.length}/{SITE_NAME_MAX}
                          </span>
                        </div>
                        <input
                          ref={nameRef}
                          id="site-name"
                          name="name"
                          type="text"
                          autoComplete="off"
                          maxLength={SITE_NAME_MAX}
                          placeholder="What should people call it?"
                          value={name}
                          onChange={(event) => {
                            setName(event.target.value);
                            clearError("name");
                          }}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? "site-name-error" : undefined}
                          className={cn(
                            "mt-2 h-12 w-full rounded-2xl border bg-background px-4 text-[15px] font-medium text-foreground placeholder:font-normal placeholder:text-muted-foreground/70 transition-[border-color,box-shadow] duration-200 focus:outline-none",
                            errors.name
                              ? "border-rose-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10"
                              : "border-input focus:border-brand focus:ring-4 focus:ring-brand/10",
                          )}
                        />
                        <FieldError id="site-name-error" message={errors.name} />
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <label
                            htmlFor="site-description"
                            className="text-sm font-semibold text-foreground"
                          >
                            Short description
                          </label>
                          <span
                            className={cn(
                              "text-xs tabular-nums",
                              description.length > SITE_DESCRIPTION_MAX - 20
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-muted-foreground",
                            )}
                          >
                            {description.length}/{SITE_DESCRIPTION_MAX}
                          </span>
                        </div>
                        <textarea
                          ref={descriptionRef}
                          id="site-description"
                          name="description"
                          rows={4}
                          maxLength={SITE_DESCRIPTION_MAX}
                          placeholder="What does it do, and why is it worth a click?"
                          value={description}
                          onChange={(event) => {
                            setDescription(event.target.value);
                            clearError("description");
                          }}
                          aria-invalid={Boolean(errors.description)}
                          aria-describedby={
                            errors.description ? "site-description-error" : "site-description-help"
                          }
                          className={cn(
                            "mt-2 min-h-[7.25rem] w-full resize-y rounded-2xl border bg-background px-4 py-3 text-[15px] leading-relaxed text-foreground placeholder:text-muted-foreground/70 transition-[border-color,box-shadow] duration-200 focus:outline-none",
                            errors.description
                              ? "border-rose-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10"
                              : "border-input focus:border-brand focus:ring-4 focus:ring-brand/10",
                          )}
                        />
                        {errors.description ? (
                          <FieldError id="site-description-error" message={errors.description} />
                        ) : (
                          <p
                            id="site-description-help"
                            className="mt-2 text-xs leading-relaxed text-muted-foreground"
                          >
                            One or two plain sentences work best. You can edit this later by
                            submitting again.
                          </p>
                        )}
                      </div>

                      <fieldset>
                        <legend className="text-sm font-semibold text-foreground">
                          Collection
                        </legend>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Choose the corner of Newbase where your site belongs.
                        </p>
                        <div className="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
                          {categories.map((item) => {
                            const visual = categoryVisuals[item.slug];
                            const Icon = visual.icon;
                            const selected = category === item.slug;
                            return (
                              <button
                                key={item.slug}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => {
                                  setCategory(item.slug);
                                  clearError("category");
                                }}
                                className={cn(
                                  "flex min-h-[3.4rem] items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition-[border-color,background-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                                  selected
                                    ? "border-brand bg-brand-soft ring-4 ring-brand/10"
                                    : "border-border bg-background hover:border-brand-border/70 hover:bg-muted/40",
                                )}
                              >
                                <span
                                  className={cn(
                                    "flex size-8 shrink-0 items-center justify-center rounded-[10px] border",
                                    visual.tileClass,
                                  )}
                                >
                                  <Icon
                                    className={cn("size-4", visual.iconClass)}
                                    strokeWidth={1.9}
                                    aria-hidden="true"
                                  />
                                </span>
                                <span className="min-w-0 flex-1 text-[13px] font-medium leading-snug text-foreground">
                                  {item.name}
                                </span>
                                {selected ? (
                                  <Check
                                    className="size-4 shrink-0 text-brand"
                                    strokeWidth={2.4}
                                    aria-hidden="true"
                                  />
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                        <FieldError id="site-category-error" message={errors.category} />
                      </fieldset>
                    </div>

                    <StepActions onBack={() => goToStep(0)} nextLabel="Review the card" />
                  </form>
                ) : null}

                {step === 2 ? (
                  <div>
                    <p className="text-xs font-semibold text-brand">Step 3 of 3</p>
                    <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
                      One last look.
                    </h2>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                      This is how your card will appear across Newbase. Publish when it feels right.
                    </p>

                    <dl className="mt-6 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background/60">
                      <ReviewRow label="Address">
                        <a
                          href={urlInput}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex max-w-full items-center gap-1.5 rounded-sm font-medium text-brand underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                        >
                          <span className="truncate">{urlInput}</span>
                          <ArrowUpRight
                            className="size-3.5 shrink-0"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </a>
                      </ReviewRow>
                      <ReviewRow label="Name">{name.trim()}</ReviewRow>
                      <ReviewRow label="Collection">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              selectedCategory
                                ? categoryVisuals[selectedCategory.slug].dotClass
                                : "bg-brand",
                            )}
                            aria-hidden="true"
                          />
                          {selectedCategory?.name ?? "No collection selected"}
                        </span>
                      </ReviewRow>
                      <ReviewRow label="Description">{description.trim()}</ReviewRow>
                    </dl>

                    {publishError ? (
                      <div
                        role="alert"
                        className="mt-4 flex items-start gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/[0.06] px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
                      >
                        <AlertCircle
                          className="mt-0.5 size-4 shrink-0"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <div>
                          <p>{publishError}</p>
                          <button
                            type="button"
                            onClick={() => goToStep(0)}
                            className="mt-1 font-semibold underline underline-offset-4 hover:opacity-80"
                          >
                            Edit the link
                          </button>
                        </div>
                      </div>
                    ) : null}

                    <p className="mt-4 flex items-start gap-2 rounded-2xl border border-border bg-muted/30 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                      <Info
                        className="mt-0.5 size-3.5 shrink-0"
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                      Your card appears at the top of Discover, in{" "}
                      {selectedCategory?.name ?? "its collection"}, and on Rank. It is saved to the
                      shared directory, so every visitor can see it and vote on it.
                    </p>

                    <div className="mt-7 flex flex-col-reverse items-stretch gap-3 border-t border-border/70 pt-6 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
                      <button
                        type="button"
                        onClick={() => goToStep(1)}
                        disabled={publishing}
                        className="inline-flex h-12 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait disabled:opacity-60"
                      >
                        <ArrowLeft className="size-4" strokeWidth={1.9} aria-hidden="true" />
                        Edit details
                      </button>
                      <button
                        type="button"
                        onClick={() => void handlePublish()}
                        disabled={publishing}
                        aria-busy={publishing || undefined}
                        className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-brand-foreground shadow-[0_14px_28px_-14px_var(--brand)] transition-[background-color,transform,scale,box-shadow] duration-200 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-safe:active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
                      >
                        {publishing ? "Publishing…" : "Publish site"}
                        <Sparkles
                          className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-110"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        <aside
          aria-label="Live card preview"
          className={cn(
            "lg:sticky lg:top-8 lg:order-last lg:mt-[3.25rem]",
            step === 2 && "order-first",
          )}
        >
          <div className="rounded-[28px] border border-border/80 bg-gradient-to-b from-brand-soft/80 via-muted/30 to-background p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-foreground">Live card preview</p>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                Updates as you type
              </span>
            </div>
            <SiteCard key={previewKey} site={previewSite} preview />
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              {step === 0
                ? "Add a link to see the domain and favicon fill in."
                : step === 1
                  ? "Try a few words. The preview updates after every keystroke."
                  : "Happy with it? Publish it to the directory."}
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default SubmitContent;
