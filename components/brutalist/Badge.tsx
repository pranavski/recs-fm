import type { ReactNode } from "react";

type Tone = "ink" | "acid" | "hot" | "electric" | "mint";

const tones: Record<Tone, string> = {
  ink: "bg-[var(--color-ink)] text-[var(--color-paper)]",
  acid: "bg-[var(--color-acid)] text-[var(--color-ink)]",
  hot: "bg-[var(--color-hot)] text-[var(--color-paper)]",
  electric: "bg-[var(--color-electric)] text-[var(--color-paper)]",
  mint: "bg-[var(--color-mint)] text-[var(--color-ink)]",
};

export function Badge({
  tone = "ink",
  children,
}: {
  tone?: Tone;
  children: ReactNode;
}) {
  return (
    <span
      className={`mono inline-flex items-center border-[2px] border-[var(--color-ink)] px-2 py-0.5 text-xs font-bold uppercase tracking-wide ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
