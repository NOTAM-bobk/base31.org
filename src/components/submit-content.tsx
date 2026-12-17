import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  Info,
  Link2,
  Loader2,
  Sparkles,
  Vote,
} from "lucide-react";
import { useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { categoryVisuals } from "@/components/category-visuals";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { SiteBadgeEmbedCard } from "@/components/site-badge";
import { SiteCard } from "@/components/site-card";
import { VoteButton } from "@/components/vote-button";
import { categories, getCategory, getCategoryForSite, type CategorySlug } from "@/data/categories";
import { compareSites, type DirectorySite } from "@/data/rank";
import {
  addSubmission,
  findListedSite,
  getDirectoryState,
  retryDirectory,
  useAllSites,
  useDirectory,
  type UserSubmission,
} from "@/lib/directory-store";
import {
  canonicalUrlKey,
  evaluateDescriptionQuality,
  normalizeSubmissionUrl,
  SITE_DESCRIPTION_MAX,
  SITE_DESCRIPTION_MIN_WORDS,
  SITE_NAME_MAX,
  siteHost,
  titleFromHost,
  validateSiteDescription,
  validateSiteName,
} from "@/lib/site-url";
import {
  CATEGORIES_MAX,
  CONTACT_EMAIL_MAX,
  countSupportVotes,
  DEFAULT_SITE_LANGUAGE,
  isSitePricing,
  LAUNCH_YEAR_MAX,
  LAUNCH_YEAR_MIN,
  MAKER_URL_MAX,
  normalizeLaunchYear,
  normalizeMakerUrl,
  parseTags,
  PRICING_OPTIONS,
  SITE_LANGUAGES,
  SUBMITTER_NAME_MAX,
  TAGS_MAX,
  TAGS_MIN,
  validateContactEmail,
  validateLanguage,
  validateLaunchYear,
  validateMakerUrl,
  validatePricing,
  validateSubmitterName,
  validateTags,
  VOTES_REQUIRED_BEFORE_SUBMIT,
  voteGateMessage,
  type SitePricing,
} from "@/lib/submission-fields";
import type { PrefillResponse } from "@/lib/prefill-types";
import { cn } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const VOTE_CANDIDATE_COUNT = 6;

const STEPS = [
  { id: "link", label: "Link", title: "Start with your link" },
  { id: "details", label: "Details", title: "Tell people what it is" },
  { id: "info", label: "More info", title: "A little more about it" },
  { id: "review", label: "Vote & publish", title: "Support others, then go live" },
] as const;

type FieldErrors = {
  url?: string;
  name?: string;
  description?: string;
  categories?: string;
  maker?: string;
  makerUrl?: string;
  language?: string;
  launchYear?: string;
  email?: string;
  pricing?: string;
  tags?: string;
};

const SPARKS = [
  { x: -58, y: -42, color: "bg-amber-400" },
  { x: 54, y: -50, color: "bg-sky-400" },
  { x: 72, y: 8, color: "bg-emerald-400" },
  { x: -72, y: 12, color: "bg-orange-400" },
  { x: 34, y: 54, color: "bg-brand" },
  { x: -40, y: 50, color: "bg-rose-400" },
] as const;

function scrollToTop(reduced: boolean | null) {
  if (typeof window === "undefined") return;
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
}

function fieldClass(hasError: boolean, extra?: string) {
  return cn(
    "mt-2 h-12 w-full rounded-2xl border bg-background px-4 text-base font-medium text-foreground placeholder:font-normal placeholder:text-muted-foreground/70 transition-[border-color,box-shadow] duration-200 focus:outline-none sm:text-[15px]",
    hasError
      ? "border-rose-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10"
      : "border-input focus:border-brand focus:ring-4 focus:ring-brand/10",
    extra,
  );
}

/** Pick a stable handful of sites that could use a vote, starting with the least-voted ones. */
function pickVoteCandidates(allSites: readonly DirectorySite[], excludeUrl: string) {
  const excludeKey = canonicalUrlKey(excludeUrl);
  const votes = getDirectoryState().votes;
  return allSites
    .filter((site) => Boolean(site.url) && canonicalUrlKey(site.url) !== excludeKey)
    .sort((a, b) => (votes[a.url] ?? 0) - (votes[b.url] ?? 0) || compareSites(a, b))
    .slice(0, VOTE_CANDIDATE_COUNT);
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
          base31.org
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
                    "mx-2 h-px min-w-3 flex-1 transition-colors duration-300 sm:mx-3",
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
}: {
  onBack?: () => void;
  backLabel?: string;
  nextLabel: string;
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
        <ArrowRight
          className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
          strokeWidth={2.1}
          aria-hidden="true"
        />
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
  base31Published,
  onReset,
  reducedMotion,
}: {
  submission: UserSubmission;
  base31Published: boolean;
  onReset: () => void;
  reducedMotion: boolean | null;
}) {
  const submissionCategories = submission.categories
    .map((slug) => getCategory(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const categoryNames = submissionCategories.map((item) => item.name);
  const site: DirectorySite = {
    name: submission.name,
    url: submission.url,
    description: submission.description,
    category: submission.category,
    categories: submission.categories,
    submittedAt: submission.createdAt,
    isUserSubmitted: true,
    ...(submission.maker ? { maker: submission.maker } : {}),
    ...(submission.makerUrl ? { makerUrl: submission.makerUrl } : {}),
    ...(submission.language ? { language: submission.language } : {}),
    ...(submission.launchYear !== undefined ? { launchYear: submission.launchYear } : {}),
    ...(submission.pricing ? { pricing: submission.pricing } : {}),
    ...(submission.tags && submission.tags.length > 0 ? { tags: submission.tags } : {}),
  };

  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-10 sm:pt-10">
      <SubmitHeader />
      <PageBreadcrumbs
        className="mt-8"
        items={[
          { label: "Home", to: "/" },
          { label: "Submit a site", to: "/submit" },
          { label: "Published" },
        ]}
      />
      <motion.section
        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="mx-auto mt-10 max-w-3xl text-center sm:mt-14"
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
          {base31Published ? "Published to base31.org" : "Live in this directory"}
        </p>
        <h1 className="mt-2 text-balance font-display text-4xl font-semibold leading-[0.96] tracking-[-0.05em] text-foreground sm:text-5xl">
          Your site is in the directory.
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
          {submission.name} now sits at the top of Discover, in{" "}
          {categoryNames.length > 0 ? categoryNames.join(", ") : "its collection"}, and on Rank. It
          is live for every visitor.
          {base31Published
            ? null
            : " The copy for base31.org did not go through this time, so it may take longer to show up there."}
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

        <div className="mx-auto mt-8 max-w-xl text-left">
          <SiteBadgeEmbedCard />
        </div>
      </motion.section>
    </main>
  );
}

export function SubmitContent() {
  const reducedMotion = useReducedMotion();
  const allSites = useAllSites();
  const { submissions, votedUrls, status: directoryStatus, error: directoryError } = useDirectory();

  const [step, setStep] = useState(0);
  const [urlInput, setUrlInput] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<CategorySlug[]>([]);
  const [maker, setMaker] = useState("");
  const [makerUrl, setMakerUrl] = useState("");
  const [language, setLanguage] = useState<string>(DEFAULT_SITE_LANGUAGE);
  const [launchYear, setLaunchYear] = useState("");
  const [email, setEmail] = useState("");
  const [pricing, setPricing] = useState<SitePricing | "">("");
  const [tagsInput, setTagsInput] = useState("");
  const [voteCandidates, setVoteCandidates] = useState<DirectorySite[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [publishError, setPublishError] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState<UserSubmission | null>(null);
  const [publishedToBase31, setPublishedToBase31] = useState(true);
  const [prefillStatus, setPrefillStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [prefillMessage, setPrefillMessage] = useState("");
  const [prefillError, setPrefillError] = useState("");

  const urlRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const makerRef = useRef<HTMLInputElement>(null);
  const makerUrlRef = useRef<HTMLInputElement>(null);
  const launchYearRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const tagsRef = useRef<HTMLInputElement>(null);

  const normalized = normalizeSubmissionUrl(urlInput);
  const host = normalized.ok ? normalized.host : "";
  const normalizedUrl = normalized.ok ? normalized.url : "";
  const duplicate = normalizedUrl ? findListedSite(normalizedUrl, submissions) : undefined;
  const parsedTags = useMemo(() => parseTags(tagsInput), [tagsInput]);
  const descriptionQuality = useMemo(() => evaluateDescriptionQuality(description), [description]);

  const supportVotes = countSupportVotes(votedUrls, normalizedUrl);
  const remainingVotes = Math.max(0, VOTES_REQUIRED_BEFORE_SUBMIT - supportVotes);
  const canPublish = remainingVotes === 0;

  const previewSite = useMemo<DirectorySite>(() => {
    const previewName = name.trim() || (host ? titleFromHost(host) : "Your site");
    const previewMakerUrl = normalizeMakerUrl(makerUrl);
    const previewLaunchYear = normalizeLaunchYear(launchYear);
    return {
      name: previewName,
      url: normalizedUrl && !duplicate ? normalizedUrl : "",
      description:
        description.trim() ||
        "Your site's story will appear here. Tell people what makes it worth a click.",
      ...(selectedCategories.length > 0
        ? { category: selectedCategories[0]!, categories: selectedCategories }
        : {}),
      ...(maker.trim() ? { maker: maker.trim() } : {}),
      ...(previewMakerUrl ? { makerUrl: previewMakerUrl } : {}),
      ...(language.trim() ? { language: language.trim() } : {}),
      ...(previewLaunchYear !== undefined && !validateLaunchYear(previewLaunchYear)
        ? { launchYear: previewLaunchYear }
        : {}),
      ...(pricing ? { pricing } : {}),
      ...(parsedTags.length > 0 ? { tags: parsedTags.slice(0, TAGS_MAX) } : {}),
      isUserSubmitted: true,
    };
  }, [
    description,
    duplicate,
    host,
    language,
    launchYear,
    maker,
    makerUrl,
    name,
    normalizedUrl,
    parsedTags,
    pricing,
    selectedCategories,
  ]);

  const selectedCategoryOptions = selectedCategories
    .map((slug) => getCategory(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const previewKey = normalizedUrl && !duplicate ? normalizedUrl : "preview-placeholder";

  const clearError = (field: keyof FieldErrors) => {
    setErrors((current) => {
      if (current[field] === undefined) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const toggleCategory = (slug: CategorySlug) => {
    if (selectedCategories.includes(slug)) {
      setSelectedCategories(selectedCategories.filter((item) => item !== slug));
      clearError("categories");
      return;
    }
    if (selectedCategories.length >= CATEGORIES_MAX) {
      setErrors((current) => ({
        ...current,
        categories: `Pick up to ${CATEGORIES_MAX} collections. Remove one to add another.`,
      }));
      return;
    }
    setSelectedCategories([...selectedCategories, slug]);
    clearError("categories");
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
      setErrors({ url: `${existing.name} is already on base31.org. Try another address.` });
      urlRef.current?.focus();
      return;
    }

    const previousSuggested = host ? titleFromHost(host) : "";
    setUrlInput(result.url);
    if (!name.trim() || name === previousSuggested) {
      setName(titleFromHost(result.host));
    }
    setPrefillStatus("idle");
    setPrefillMessage("");
    setPrefillError("");
    goToStep(1);
  };

  const handlePrefill = async (options?: { metadataOnly?: boolean; openDetails?: boolean }) => {
    if (prefillStatus === "loading" || !normalizedUrl) return;
    const metadataOnly = options?.metadataOnly === true;
    setPrefillStatus("loading");
    setPrefillMessage("");
    setPrefillError("");
    try {
      const response = await fetch("/api/prefill", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({
          url: normalizedUrl,
          ...(metadataOnly ? { metadataOnly: true } : {}),
        }),
      });
      const payload = (await response.json().catch(() => null)) as PrefillResponse | null;
      if (!payload || payload.ok !== true) {
        throw new Error(
          payload && payload.ok === false
            ? payload.error
            : "Could not prefill that site right now. Try again.",
        );
      }
      const { fields, source } = payload;
      setName(fields.name);
      setDescription(fields.description);
      setSelectedCategories(fields.categories);
      setTagsInput(fields.tags.join(", "));
      if (fields.pricing) setPricing(fields.pricing);
      if (fields.maker) setMaker(fields.maker);
      if (fields.language && !validateLanguage(fields.language)) setLanguage(fields.language);
      setErrors({});
      setPrefillStatus("done");
      setPrefillMessage(
        `${metadataOnly ? "Autopilot filled" : source === "ai" ? "AI filled" : "Filled"} the form from ${
          host || "the site"
        }'s metadata. Review it before you continue.`,
      );
      if (options?.openDetails) goToStep(1);
    } catch (error) {
      setPrefillStatus("error");
      setPrefillError(
        error instanceof Error
          ? error.message
          : "Could not prefill that site right now. Try again.",
      );
    }
  };

  const handleDetailsSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nameError = validateSiteName(name);
    const descriptionError = validateSiteDescription(description);
    const nextErrors: FieldErrors = {};
    if (nameError) nextErrors.name = nameError;
    if (descriptionError) nextErrors.description = descriptionError;
    if (selectedCategories.length === 0) {
      nextErrors.categories = "Pick at least one collection.";
    } else if (selectedCategories.length > CATEGORIES_MAX) {
      nextErrors.categories = `Pick up to ${CATEGORIES_MAX} collections.`;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      if (nameError) nameRef.current?.focus();
      else if (descriptionError) descriptionRef.current?.focus();
      return;
    }

    goToStep(2);
  };

  const handleInfoSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const makerError = validateSubmitterName(maker);
    const makerUrlError = validateMakerUrl(makerUrl);
    const languageError = validateLanguage(language);
    const launchYearError = validateLaunchYear(launchYear);
    const emailError = validateContactEmail(email);
    const pricingError = validatePricing(pricing);
    const tagsError = validateTags(parsedTags);
    const nextErrors: FieldErrors = {};
    if (makerError) nextErrors.maker = makerError;
    if (makerUrlError) nextErrors.makerUrl = makerUrlError;
    if (languageError) nextErrors.language = languageError;
    if (launchYearError) nextErrors.launchYear = launchYearError;
    if (emailError) nextErrors.email = emailError;
    if (pricingError) nextErrors.pricing = pricingError;
    if (tagsError) nextErrors.tags = tagsError;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      if (makerError) makerRef.current?.focus();
      else if (makerUrlError) makerUrlRef.current?.focus();
      else if (launchYearError) launchYearRef.current?.focus();
      else if (emailError) emailRef.current?.focus();
      else if (tagsError) tagsRef.current?.focus();
      return;
    }

    setVoteCandidates(pickVoteCandidates(allSites, normalizedUrl));
    goToStep(3);
  };

  const handlePublish = async () => {
    if (publishing) return;
    if (selectedCategories.length === 0) {
      setErrors({ categories: "Pick at least one collection." });
      setStep(1);
      return;
    }
    if (!canPublish) {
      setPublishError(voteGateMessage());
      return;
    }
    if (!isSitePricing(pricing)) {
      setStep(2);
      return;
    }

    setPublishing(true);
    setPublishError("");
    const normalizedMakerUrl = normalizeMakerUrl(makerUrl);
    const parsedLaunchYear = normalizeLaunchYear(launchYear);
    const result = await addSubmission({
      name,
      url: urlInput,
      description,
      category: selectedCategories[0]!,
      categories: selectedCategories,
      maker,
      ...(normalizedMakerUrl ? { makerUrl: normalizedMakerUrl } : {}),
      ...(language.trim() ? { language: language.trim() } : {}),
      ...(parsedLaunchYear !== undefined ? { launchYear: parsedLaunchYear } : {}),
      email,
      pricing,
      tags: parsedTags,
    });
    setPublishing(false);
    if (!result.ok) {
      setPublishError(result.error);
      return;
    }

    setPublished(result.submission);
    setPublishedToBase31(result.base31Published);
    scrollToTop(reducedMotion);
  };

  const resetFlow = () => {
    setPublished(null);
    setPublishedToBase31(true);
    setStep(0);
    setUrlInput("");
    setName("");
    setDescription("");
    setSelectedCategories([]);
    setMaker("");
    setMakerUrl("");
    setLanguage(DEFAULT_SITE_LANGUAGE);
    setLaunchYear("");
    setEmail("");
    setPricing("");
    setTagsInput("");
    setVoteCandidates([]);
    setErrors({});
    setPublishError("");
    setPrefillStatus("idle");
    setPrefillMessage("");
    setPrefillError("");
    scrollToTop(reducedMotion);
  };

  if (published) {
    return (
      <SuccessView
        submission={published}
        base31Published={publishedToBase31}
        onReset={resetFlow}
        reducedMotion={reducedMotion}
      />
    );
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
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-10 sm:pt-10">
      <SubmitHeader />
      <PageBreadcrumbs
        className="mt-8"
        items={[{ label: "Home", to: "/" }, { label: "Submit a site" }]}
      />

      <div className="mt-6 max-w-2xl sm:mt-8">
        <span className="inline-flex items-center rounded-full border border-brand-border/70 bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
          Free to list
        </span>
        <h1 className="mt-4 text-balance font-display text-4xl font-semibold leading-[0.96] tracking-[-0.05em] text-foreground sm:text-6xl">
          Put your site on the map.
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
          Paste the link, tell us what it is, add a few details, and back other sites before yours
          goes live. Four short steps, one nice listing.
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
                    <p className="text-xs font-semibold text-brand">Step 1 of {STEPS.length}</p>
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

                    <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground">
                          <Bot className="size-4" strokeWidth={2} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground">Autopilot</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                            Fill name, description, collections, tags and language from{" "}
                            {host || "your link"} metadata, then review the details yourself.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void handlePrefill({ metadataOnly: true, openDetails: true })
                        }
                        disabled={!normalizedUrl || prefillStatus === "loading"}
                        aria-busy={prefillStatus === "loading" || undefined}
                        className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-full border border-foreground bg-foreground px-4 text-sm font-semibold text-background transition-[opacity,transform,scale] duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-60 motion-safe:active:scale-95 sm:w-auto"
                      >
                        {prefillStatus === "loading" ? (
                          <Loader2
                            className="size-4 animate-spin motion-reduce:animate-none"
                            aria-hidden="true"
                          />
                        ) : (
                          <Bot className="size-4" strokeWidth={2} aria-hidden="true" />
                        )}
                        {prefillStatus === "loading" ? "Reading metadata…" : "Autopilot"}
                      </button>
                    </div>
                    {prefillStatus === "error" && prefillError ? (
                      <p
                        role="alert"
                        className="mt-2.5 flex items-start gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                      >
                        <AlertCircle
                          className="mt-px size-3.5 shrink-0"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        {prefillError}
                      </p>
                    ) : null}

                    <StepActions nextLabel="Continue to details" />
                  </form>
                ) : null}

                {step === 1 ? (
                  <form onSubmit={handleDetailsSubmit} noValidate>
                    <p className="text-xs font-semibold text-brand">Step 2 of {STEPS.length}</p>
                    <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
                      Tell people what it is.
                    </h2>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                      A clear name and a short description do most of the work. Pick up to three
                      collections that fit best.
                    </p>

                    <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-brand-border/70 bg-gradient-to-br from-brand-soft/70 via-card to-card p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground shadow-[0_10px_20px_-12px_var(--brand)]">
                          <Sparkles className="size-4" strokeWidth={2} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground">
                            Prefill from the site
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                            Reads {host || "your link"} metadata and suggests a name, description,
                            collections, tags and pricing. Edit anything you like.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handlePrefill()}
                        disabled={prefillStatus === "loading" || !normalizedUrl}
                        aria-busy={prefillStatus === "loading" || undefined}
                        className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-foreground px-4 text-sm font-semibold text-background transition-[opacity,transform,scale] duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait disabled:opacity-60 motion-safe:active:scale-95 sm:w-auto"
                      >
                        {prefillStatus === "loading" ? (
                          <Loader2
                            className="size-4 animate-spin motion-reduce:animate-none"
                            aria-hidden="true"
                          />
                        ) : (
                          <Sparkles className="size-4" strokeWidth={2} aria-hidden="true" />
                        )}
                        {prefillStatus === "loading" ? "Reading site…" : "Prefill with AI"}
                      </button>
                    </div>
                    {prefillStatus === "done" && prefillMessage ? (
                      <p
                        role="status"
                        className="mt-2.5 flex items-start gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300"
                      >
                        <Check
                          className="mt-px size-3.5 shrink-0"
                          strokeWidth={2.4}
                          aria-hidden="true"
                        />
                        {prefillMessage}
                      </p>
                    ) : null}
                    {prefillStatus === "error" && prefillError ? (
                      <p
                        role="alert"
                        className="mt-2.5 flex items-start gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                      >
                        <AlertCircle
                          className="mt-px size-3.5 shrink-0"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        {prefillError}
                      </p>
                    ) : null}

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
                          className={fieldClass(Boolean(errors.name))}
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
                            "mt-2 min-h-[7.25rem] w-full resize-y rounded-2xl border bg-background px-4 py-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground/70 transition-[border-color,box-shadow] duration-200 focus:outline-none sm:text-[15px]",
                            errors.description
                              ? "border-rose-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10"
                              : "border-input focus:border-brand focus:ring-4 focus:ring-brand/10",
                          )}
                        />
                        {errors.description ? (
                          <FieldError id="site-description-error" message={errors.description} />
                        ) : description.trim() ? (
                          <div
                            id="site-description-help"
                            role="status"
                            aria-live="polite"
                            className={cn(
                              "mt-2 text-xs leading-relaxed",
                              descriptionQuality.ok
                                ? "text-emerald-700 dark:text-emerald-300"
                                : "text-amber-700 dark:text-amber-300",
                            )}
                          >
                            <p className="flex items-start gap-1.5 font-medium">
                              {descriptionQuality.ok ? (
                                <Check
                                  className="mt-px size-3.5 shrink-0"
                                  strokeWidth={2.4}
                                  aria-hidden="true"
                                />
                              ) : (
                                <AlertCircle
                                  className="mt-px size-3.5 shrink-0"
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                              )}
                              {descriptionQuality.ok
                                ? descriptionQuality.hint
                                : (descriptionQuality.message ?? descriptionQuality.hint)}
                            </p>
                            {!descriptionQuality.ok ? (
                              <p className="mt-1 pl-5 text-muted-foreground">
                                {descriptionQuality.qualityWordCount} specific words so far · need
                                at least {SITE_DESCRIPTION_MIN_WORDS} words and 4 specific ones.
                              </p>
                            ) : null}
                          </div>
                        ) : (
                          <p
                            id="site-description-help"
                            className="mt-2 text-xs leading-relaxed text-muted-foreground"
                          >
                            One or two plain sentences work best. Use at least{" "}
                            {SITE_DESCRIPTION_MIN_WORDS} real words that say what the site does and
                            who it is for.
                          </p>
                        )}
                      </div>

                      <fieldset>
                        <legend className="sr-only">Collections</legend>
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className="text-sm font-semibold text-foreground"
                            aria-hidden="true"
                          >
                            Collections
                          </span>
                          <span className="text-xs tabular-nums text-muted-foreground">
                            {selectedCategories.length}/{CATEGORIES_MAX} selected
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Pick up to {CATEGORIES_MAX}. The first one you choose is the main
                          collection shown on your card.
                        </p>
                        <div className="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
                          {categories.map((item) => {
                            const visual = categoryVisuals[item.slug];
                            const Icon = visual.icon;
                            const selectedIndex = selectedCategories.indexOf(item.slug);
                            const selected = selectedIndex >= 0;
                            return (
                              <button
                                key={item.slug}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => toggleCategory(item.slug)}
                                className={cn(
                                  "flex min-h-[3.4rem] items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-[border-color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                                  selected
                                    ? "border-brand bg-brand-soft/60"
                                    : "border-border bg-background hover:border-foreground/20 hover:bg-muted/40",
                                )}
                              >
                                <span
                                  className={cn(
                                    "flex size-8 shrink-0 items-center justify-center rounded-lg border",
                                    visual.tileClass,
                                  )}
                                >
                                  <Icon
                                    className={cn("size-4", visual.iconClass)}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                  />
                                </span>
                                <span className="min-w-0 flex-1 text-[13px] font-medium leading-snug text-foreground">
                                  {item.name}
                                </span>
                                {selected ? (
                                  <span className="inline-flex shrink-0 items-center gap-1.5">
                                    {selectedIndex === 0 ? (
                                      <span className="text-[10px] font-semibold text-brand">
                                        Main
                                      </span>
                                    ) : null}
                                    <span className="flex size-5 items-center justify-center rounded-md bg-brand text-brand-foreground">
                                      <Check
                                        className="size-3.5"
                                        strokeWidth={2.8}
                                        aria-hidden="true"
                                      />
                                    </span>
                                  </span>
                                ) : (
                                  <span
                                    className="size-5 shrink-0 rounded-md border border-border bg-background"
                                    aria-hidden="true"
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                        <FieldError id="site-categories-error" message={errors.categories} />
                      </fieldset>
                    </div>

                    <StepActions onBack={() => goToStep(0)} nextLabel="Add more info" />
                  </form>
                ) : null}

                {step === 2 ? (
                  <form onSubmit={handleInfoSubmit} noValidate>
                    <p className="text-xs font-semibold text-brand">Step 3 of {STEPS.length}</p>
                    <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
                      A little more about it.
                    </h2>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                      People like to know who made a site, how it is paid for and what it is about.
                      Your email stays private.
                    </p>

                    <div className="mt-6 space-y-5">
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <label
                            htmlFor="site-maker"
                            className="text-sm font-semibold text-foreground"
                          >
                            Made by
                          </label>
                          <span className="text-xs tabular-nums text-muted-foreground">
                            {maker.length}/{SUBMITTER_NAME_MAX}
                          </span>
                        </div>
                        <input
                          ref={makerRef}
                          id="site-maker"
                          name="maker"
                          type="text"
                          autoComplete="name"
                          maxLength={SUBMITTER_NAME_MAX}
                          placeholder="Your name or your team"
                          value={maker}
                          onChange={(event) => {
                            setMaker(event.target.value);
                            clearError("maker");
                          }}
                          aria-invalid={Boolean(errors.maker)}
                          aria-describedby={errors.maker ? "site-maker-error" : undefined}
                          className={fieldClass(Boolean(errors.maker))}
                        />
                        <FieldError id="site-maker-error" message={errors.maker} />
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <label
                            htmlFor="site-maker-url"
                            className="text-sm font-semibold text-foreground"
                          >
                            Maker link{" "}
                            <span className="font-normal text-muted-foreground">(optional)</span>
                          </label>
                          <span className="text-xs tabular-nums text-muted-foreground">
                            {makerUrl.length}/{MAKER_URL_MAX}
                          </span>
                        </div>
                        <input
                          ref={makerUrlRef}
                          id="site-maker-url"
                          name="makerUrl"
                          type="url"
                          inputMode="url"
                          autoComplete="url"
                          autoCapitalize="none"
                          spellCheck={false}
                          maxLength={MAKER_URL_MAX}
                          placeholder="https://your-portfolio.com"
                          value={makerUrl}
                          onChange={(event) => {
                            setMakerUrl(event.target.value);
                            clearError("makerUrl");
                          }}
                          aria-invalid={Boolean(errors.makerUrl)}
                          aria-describedby={
                            errors.makerUrl ? "site-maker-url-error" : "site-maker-url-help"
                          }
                          className={fieldClass(Boolean(errors.makerUrl))}
                        />
                        {errors.makerUrl ? (
                          <FieldError id="site-maker-url-error" message={errors.makerUrl} />
                        ) : (
                          <p
                            id="site-maker-url-help"
                            className="mt-2 text-xs leading-relaxed text-muted-foreground"
                          >
                            A portfolio, profile or social link. It is shown on your public card.
                          </p>
                        )}
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="site-language"
                            className="text-sm font-semibold text-foreground"
                          >
                            Main language
                          </label>
                          <select
                            id="site-language"
                            name="language"
                            value={language}
                            onChange={(event) => {
                              setLanguage(event.target.value);
                              clearError("language");
                            }}
                            aria-invalid={Boolean(errors.language)}
                            aria-describedby={errors.language ? "site-language-error" : undefined}
                            className={fieldClass(Boolean(errors.language))}
                          >
                            {SITE_LANGUAGES.map((item) => (
                              <option key={item} value={item}>
                                {item}
                              </option>
                            ))}
                          </select>
                          <FieldError id="site-language-error" message={errors.language} />
                        </div>

                        <div>
                          <label
                            htmlFor="site-launch-year"
                            className="text-sm font-semibold text-foreground"
                          >
                            Launch year{" "}
                            <span className="font-normal text-muted-foreground">(optional)</span>
                          </label>
                          <input
                            ref={launchYearRef}
                            id="site-launch-year"
                            name="launchYear"
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            maxLength={4}
                            placeholder={String(LAUNCH_YEAR_MAX - 1)}
                            value={launchYear}
                            onChange={(event) => {
                              setLaunchYear(event.target.value.replace(/[^0-9]/g, ""));
                              clearError("launchYear");
                            }}
                            aria-invalid={Boolean(errors.launchYear)}
                            aria-describedby={
                              errors.launchYear ? "site-launch-year-error" : "site-launch-year-help"
                            }
                            className={fieldClass(Boolean(errors.launchYear))}
                          />
                          {errors.launchYear ? (
                            <FieldError id="site-launch-year-error" message={errors.launchYear} />
                          ) : (
                            <p
                              id="site-launch-year-help"
                              className="mt-2 text-xs leading-relaxed text-muted-foreground"
                            >
                              Between {LAUNCH_YEAR_MIN} and {LAUNCH_YEAR_MAX}. Leave blank if you
                              are not sure.
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="site-email"
                          className="text-sm font-semibold text-foreground"
                        >
                          Contact email
                        </label>
                        <input
                          ref={emailRef}
                          id="site-email"
                          name="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          maxLength={CONTACT_EMAIL_MAX}
                          placeholder="you@example.com"
                          value={email}
                          onChange={(event) => {
                            setEmail(event.target.value);
                            clearError("email");
                          }}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? "site-email-error" : "site-email-help"}
                          className={fieldClass(Boolean(errors.email))}
                        />
                        {errors.email ? (
                          <FieldError id="site-email-error" message={errors.email} />
                        ) : (
                          <p
                            id="site-email-help"
                            className="mt-2 text-xs leading-relaxed text-muted-foreground"
                          >
                            We only use this to reach you about your listing. It is never shown
                            publicly.
                          </p>
                        )}
                      </div>

                      <fieldset>
                        <legend className="text-sm font-semibold text-foreground">Pricing</legend>
                        <p className="mt-1 text-xs text-muted-foreground">
                          How do people pay to use your site?
                        </p>
                        <div className="mt-3 grid gap-2 sm:grid-cols-3">
                          {PRICING_OPTIONS.map((option) => {
                            const selected = pricing === option.value;
                            return (
                              <button
                                key={option.value}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => {
                                  setPricing(option.value);
                                  clearError("pricing");
                                }}
                                className={cn(
                                  "rounded-2xl border px-3 py-2.5 text-left transition-[border-color,background-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                                  selected
                                    ? "border-brand bg-brand-soft ring-4 ring-brand/10"
                                    : "border-border bg-background hover:border-brand-border/70 hover:bg-muted/40",
                                )}
                              >
                                <span className="flex items-center justify-between gap-2">
                                  <span className="text-sm font-semibold text-foreground">
                                    {option.label}
                                  </span>
                                  {selected ? (
                                    <Check
                                      className="size-4 shrink-0 text-brand"
                                      strokeWidth={2.4}
                                      aria-hidden="true"
                                    />
                                  ) : null}
                                </span>
                                <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
                                  {option.hint}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        <FieldError id="site-pricing-error" message={errors.pricing} />
                      </fieldset>

                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <label
                            htmlFor="site-tags"
                            className="text-sm font-semibold text-foreground"
                          >
                            Tags
                          </label>
                          <span
                            className={cn(
                              "text-xs tabular-nums",
                              parsedTags.length > TAGS_MAX
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-muted-foreground",
                            )}
                          >
                            {parsedTags.length}/{TAGS_MAX}
                          </span>
                        </div>
                        <input
                          ref={tagsRef}
                          id="site-tags"
                          name="tags"
                          type="text"
                          autoComplete="off"
                          autoCapitalize="none"
                          placeholder="puzzle, daily, browser game"
                          value={tagsInput}
                          onChange={(event) => {
                            setTagsInput(event.target.value);
                            clearError("tags");
                          }}
                          aria-invalid={Boolean(errors.tags)}
                          aria-describedby={errors.tags ? "site-tags-error" : "site-tags-help"}
                          className={fieldClass(Boolean(errors.tags))}
                        />
                        {parsedTags.length > 0 ? (
                          <ul aria-label="Tags preview" className="mt-2 flex flex-wrap gap-1.5">
                            {parsedTags.slice(0, TAGS_MAX + 2).map((tag) => (
                              <li
                                key={tag}
                                className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
                              >
                                #{tag}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        {errors.tags ? (
                          <FieldError id="site-tags-error" message={errors.tags} />
                        ) : (
                          <p
                            id="site-tags-help"
                            className="mt-2 text-xs leading-relaxed text-muted-foreground"
                          >
                            Separate tags with commas. Add {TAGS_MIN} to {TAGS_MAX} short tags that
                            describe your site.
                          </p>
                        )}
                      </div>
                    </div>

                    <StepActions onBack={() => goToStep(1)} nextLabel="Continue to voting" />
                  </form>
                ) : null}

                {step === 3 ? (
                  <div>
                    <p className="text-xs font-semibold text-brand">Step 4 of {STEPS.length}</p>
                    <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
                      Support others, then go live.
                    </h2>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                      base31.org works when people back good sites. Vote for{" "}
                      {VOTES_REQUIRED_BEFORE_SUBMIT} other sites to unlock publishing, then check
                      your card.
                    </p>

                    <section
                      aria-labelledby="support-heading"
                      className="mt-6 rounded-2xl border border-border bg-background/60 p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3
                            id="support-heading"
                            className="flex items-center gap-2 text-sm font-semibold text-foreground"
                          >
                            <Vote
                              className="size-4 text-brand"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                            Vote for other sites
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {canPublish
                              ? `You're set. You have backed ${supportVotes} ${
                                  supportVotes === 1 ? "site" : "sites"
                                }. You can still add more votes below.`
                              : `Pick ${remainingVotes} more ${
                                  remainingVotes === 1 ? "site" : "sites"
                                } you like. Every vote helps a small site get found.`}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold tabular-nums",
                            canPublish
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                              : "bg-brand-soft text-brand",
                          )}
                        >
                          {canPublish ? (
                            <Check className="size-3.5" strokeWidth={2.6} aria-hidden="true" />
                          ) : null}
                          {supportVotes} of {VOTES_REQUIRED_BEFORE_SUBMIT} votes
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label="Votes cast toward publishing"
                        aria-valuemin={0}
                        aria-valuemax={VOTES_REQUIRED_BEFORE_SUBMIT}
                        aria-valuenow={Math.min(supportVotes, VOTES_REQUIRED_BEFORE_SUBMIT)}
                        className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
                      >
                        <div
                          className={cn(
                            "h-full rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none",
                            canPublish ? "bg-emerald-500" : "bg-brand",
                          )}
                          style={{
                            width: `${Math.min(
                              100,
                              (supportVotes / VOTES_REQUIRED_BEFORE_SUBMIT) * 100,
                            )}%`,
                          }}
                        />
                      </div>

                      {directoryStatus === "error" ? (
                        <div
                          role="alert"
                          className="mt-4 flex flex-col items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/[0.07] px-3.5 py-3 text-xs text-amber-800 dark:text-amber-200"
                        >
                          <span className="flex items-start gap-2">
                            <Info
                              className="mt-0.5 size-3.5 shrink-0"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                            {directoryError ?? "Live votes are unavailable right now."}
                          </span>
                          <button
                            type="button"
                            onClick={() => void retryDirectory()}
                            className="font-semibold underline underline-offset-4 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            Try again
                          </button>
                        </div>
                      ) : directoryStatus === "loading" ? (
                        <p className="mt-4 text-xs text-muted-foreground">
                          Loading sites to vote on…
                        </p>
                      ) : voteCandidates.length > 0 ? (
                        <ul className="mt-4 space-y-2">
                          {voteCandidates.map((site) => {
                            const siteCategory = getCategoryForSite(site);
                            return (
                              <li
                                key={site.url}
                                className="flex items-center gap-3 rounded-xl border border-border/80 bg-card px-3 py-2.5"
                              >
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-semibold text-foreground">
                                    {site.name}
                                  </p>
                                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                    {siteHost(site.url)}
                                    {siteCategory ? ` · ${siteCategory.name}` : ""}
                                  </p>
                                </div>
                                <VoteButton site={site} />
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <p className="mt-4 text-xs text-muted-foreground">
                          No other sites are available to vote on right now.
                        </p>
                      )}
                    </section>

                    <h3 className="mt-6 text-sm font-semibold text-foreground">Review your card</h3>
                    <dl className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background/60">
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
                      <ReviewRow
                        label={selectedCategoryOptions.length === 1 ? "Collection" : "Collections"}
                      >
                        {selectedCategoryOptions.length > 0 ? (
                          <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                            {selectedCategoryOptions.map((item, index) => (
                              <span key={item.slug} className="inline-flex items-center gap-1.5">
                                {index === 0 ? (
                                  <span
                                    className={cn(
                                      "size-1.5 rounded-full",
                                      categoryVisuals[item.slug].dotClass,
                                    )}
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <span className="text-muted-foreground/40" aria-hidden="true">
                                    ·
                                  </span>
                                )}
                                {item.name}
                                {index === 0 && selectedCategoryOptions.length > 1 ? (
                                  <span className="rounded-md bg-brand-soft px-1.5 py-px text-[10px] font-semibold text-brand">
                                    Main
                                  </span>
                                ) : null}
                              </span>
                            ))}
                          </span>
                        ) : (
                          "No collection selected"
                        )}
                      </ReviewRow>
                      <ReviewRow label="Description">{description.trim()}</ReviewRow>
                      <ReviewRow label="Made by">{maker.trim()}</ReviewRow>
                      {makerUrl.trim() ? (
                        <ReviewRow label="Maker link">
                          <a
                            href={normalizeMakerUrl(makerUrl) || makerUrl.trim()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex max-w-full items-center gap-1.5 rounded-sm font-medium text-brand underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            <span className="truncate">
                              {normalizeMakerUrl(makerUrl) || makerUrl.trim()}
                            </span>
                            <ArrowUpRight
                              className="size-3.5 shrink-0"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          </a>
                        </ReviewRow>
                      ) : null}
                      <ReviewRow label="Language">{language.trim()}</ReviewRow>
                      {launchYear.trim() ? (
                        <ReviewRow label="Launch year">{launchYear.trim()}</ReviewRow>
                      ) : null}
                      <ReviewRow label="Email">
                        <span className="inline-flex flex-wrap items-center gap-1.5">
                          <span className="break-all">{email.trim()}</span>
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                            Private
                          </span>
                        </span>
                      </ReviewRow>
                      <ReviewRow label="Pricing">
                        {isSitePricing(pricing)
                          ? PRICING_OPTIONS.find((option) => option.value === pricing)?.label
                          : "Not set"}
                      </ReviewRow>
                      <ReviewRow label="Tags">
                        <span className="flex flex-wrap gap-1.5">
                          {parsedTags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                            >
                              #{tag}
                            </span>
                          ))}
                        </span>
                      </ReviewRow>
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
                            onClick={() => goToStep(2)}
                            className="mt-1 font-semibold underline underline-offset-4 hover:opacity-80"
                          >
                            Edit details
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
                      {selectedCategoryOptions.length > 0
                        ? selectedCategoryOptions.map((item) => item.name).join(", ")
                        : "its collection"}
                      , and on Rank. It is saved to the shared directory, so every visitor can see
                      it and vote on it.
                    </p>

                    <div className="mt-7 flex flex-col-reverse items-stretch gap-3 border-t border-border/70 pt-6 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
                      <button
                        type="button"
                        onClick={() => goToStep(2)}
                        disabled={publishing}
                        className="inline-flex h-12 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait disabled:opacity-60"
                      >
                        <ArrowLeft className="size-4" strokeWidth={1.9} aria-hidden="true" />
                        Edit details
                      </button>
                      <button
                        type="button"
                        onClick={() => void handlePublish()}
                        disabled={publishing || !canPublish}
                        aria-busy={publishing || undefined}
                        className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-brand-foreground shadow-[0_14px_28px_-14px_var(--brand)] transition-[background-color,transform,scale,box-shadow] duration-200 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-safe:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:brightness-100"
                      >
                        {publishing
                          ? "Publishing…"
                          : canPublish
                            ? "Publish site"
                            : `Vote for ${remainingVotes} more ${
                                remainingVotes === 1 ? "site" : "sites"
                              }`}
                        <ArrowRight
                          className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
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

        <aside aria-label="Live card preview" className="lg:sticky lg:top-8 lg:order-last">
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
                  : step === 2
                    ? "Pricing, tags, language and more show up on your card."
                    : canPublish
                      ? "Ready when you are. Publish it to the directory."
                      : "Vote for other sites above to unlock publishing."}
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default SubmitContent;
