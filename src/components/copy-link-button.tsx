import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to the selection-based copy below.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    return copied;
  } catch {
    return false;
  }
}

export function CopyLinkButton({
  url,
  name,
  className,
}: {
  url: string;
  name: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  return (
    <button
      type="button"
      title="Copy link"
      aria-label={copied ? `Link copied for ${name}` : `Copy link for ${name}`}
      onClick={async () => {
        const ok = await copyText(url);
        if (!ok) {
          toast.error("Could not copy the link.");
          return;
        }
        setCopied(true);
        toast.success("Link copied");
        if (timer.current) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 1600);
      }}
      className={cn(
        "relative z-10 inline-flex size-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-foreground/75 bg-background text-foreground shadow-[0_2px_0_var(--sketch-shadow)] transition-[color,background-color,border-color,box-shadow,transform] duration-150 motion-safe:hover:-translate-y-0.5 hover:border-foreground hover:bg-brand-soft hover:text-brand hover:shadow-[0_3px_0_var(--sketch-shadow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-safe:active:translate-y-px",
        className,
      )}
    >
      {copied ? (
        <Check className="size-4" strokeWidth={2.4} aria-hidden="true" />
      ) : (
        <Copy className="size-4" strokeWidth={2} aria-hidden="true" />
      )}
    </button>
  );
}

export default CopyLinkButton;
