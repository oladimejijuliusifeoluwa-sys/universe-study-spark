// Small pieces every UniVerse page shares. The answer-sheet bubble is the app's mark.
import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ApiError } from "@/lib/web-api";

export type BubbleState = "idle" | "chosen" | "right" | "wrong";

export function Bubble({ letter, size = 36, state = "idle" }: { letter: string; size?: number; state?: BubbleState }) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.44 }}
      className={cn(
        "font-display inline-flex shrink-0 items-center justify-center rounded-full leading-none font-bold transition-colors",
        state === "idle" && "border-primary bg-background text-primary-deep border-2",
        (state === "chosen" || state === "right") && "bg-primary text-primary-foreground",
        state === "wrong" && "bg-destructive text-destructive-foreground",
      )}
    >
      {letter}
    </span>
  );
}

export function Avatar({ name, url, size = 44 }: { name: string; url: string | null; size?: number }) {
  if (url) {
    return (
      <img src={url} alt="" width={size} height={size} style={{ width: size, height: size }} className="shrink-0 rounded-full object-cover" />
    );
  }
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      className="bg-primary text-primary-foreground font-display inline-flex shrink-0 items-center justify-center rounded-full font-bold"
    >
      {initials(name)}
    </span>
  );
}

export function LevelBadge({ school, level }: { school: string; level: number }) {
  return (
    <span className="bg-badge text-badge-foreground inline-block rounded-full px-2 py-0.5 text-[13px] font-semibold whitespace-nowrap">
      {school} {level}L
    </span>
  );
}

export function CourseTag({ code }: { code: string }) {
  return (
    <span className="bg-secondary text-primary-deep inline-block rounded-full px-2 py-0.5 text-[13px] font-semibold whitespace-nowrap">
      {code}
    </span>
  );
}

export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 pt-6 pb-4">
      <h1 className="font-display text-foreground text-[34px] leading-[1.15] font-extrabold">{children}</h1>
      {action}
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 pt-8 pb-3">
      <h2 className="font-display text-foreground text-[22px] leading-7 font-bold">{children}</h2>
      {action}
    </div>
  );
}

export const quietLink = "text-primary-deep text-[15px] font-semibold hover:underline";

export function Chip({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "min-h-11 cursor-pointer rounded-full px-4 text-[15px] font-semibold transition-colors",
        selected ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-border",
      )}
    >
      {label}
    </button>
  );
}

export function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-4 pt-4" role="status" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-3">
          <div className="bg-muted size-11 rounded-2xl" />
          <div className="flex-1 space-y-2">
            <div className="bg-muted h-3.5 w-3/4 rounded-full" />
            <div className="bg-muted h-3 w-1/2 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Says what did not load, in plain words, with a way to try again. A missing item gets a way home instead. */
export function LoadFailed({ what, error, onRetry }: { what: string; error?: unknown; onRetry: () => void }) {
  const missing = error instanceof ApiError && (error.status === 404 || error.status === 400);
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <p className="text-foreground text-[17px]">
        {missing ? `We could not find ${what}. It may have been removed.` : `We could not load ${what}. Check your network and try again.`}
      </p>
      {missing ? (
        <Button asChild variant="quiet" size="big">
          <Link to="/home">Back to Home</Link>
        </Button>
      ) : (
        <Button variant="quiet" size="big" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function AiWaiting({ label = "AI is reading your PDF..." }: { label?: string }) {
  return (
    <div className="space-y-4 py-4" role="status">
      <div className="flex items-center gap-3">
        <Loader2 className="text-primary size-6 animate-spin" aria-hidden />
        <p className="text-foreground text-[17px] font-semibold">{label}</p>
      </div>
      <div className="animate-pulse space-y-2">
        <div className="bg-muted h-3.5 w-full rounded-full" />
        <div className="bg-muted h-3.5 w-11/12 rounded-full" />
        <div className="bg-muted h-3.5 w-4/5 rounded-full" />
        <div className="bg-muted h-3.5 w-2/3 rounded-full" />
      </div>
    </div>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Bubble letter="U" size={32} state="chosen" />
      <span className="font-display text-primary-deep text-2xl font-extrabold">UniVerse</span>
    </span>
  );
}
