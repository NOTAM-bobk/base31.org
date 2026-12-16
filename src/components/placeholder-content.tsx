import { motion, useReducedMotion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

export function PlaceholderContent({ title, note }: { title: string; note?: string }) {
  const reducedMotion = useReducedMotion();

  return (
    <main className="mx-auto max-w-3xl px-6 pb-16 pt-28 sm:px-10 sm:pt-32">
      <header className="mb-8">
        <h1 className="font-display text-5xl font-semibold leading-[0.95] tracking-[-0.05em] text-foreground sm:text-6xl">
          {title}
        </h1>
        {note ? (
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            {note}
          </p>
        ) : null}
      </header>

      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6">
        <div className="space-y-3" aria-hidden="true">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-1/2" />
        </div>

        <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-[2px]">
          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-2xl text-foreground sm:text-3xl"
          >
            Coming soon
          </motion.p>
        </div>
      </div>
    </main>
  );
}

export default PlaceholderContent;
