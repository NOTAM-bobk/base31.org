import { motion, useReducedMotion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

export function ProfileContent() {
  const reducedMotion = useReducedMotion();

  return (
    <main className="mx-auto max-w-3xl px-6 pb-16 pt-28 sm:px-10 sm:pt-32">
      <header className="mb-8">
        <h1 className="font-display text-4xl leading-none text-foreground sm:text-6xl">
          Profile
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          Your saved sites, votes and submissions will live here.
        </p>
      </header>

      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6">
        <div className="space-y-4" aria-hidden="true">
          <div className="flex items-center gap-4">
            <Skeleton className="size-16 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </div>
          <Skeleton className="h-3 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-3/4" />
        </div>

        <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-[2px]">
          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-2xl text-foreground sm:text-3xl"
          >
            Feature coming soon
          </motion.p>
        </div>
      </div>
    </main>
  );
}

export default ProfileContent;
