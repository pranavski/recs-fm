import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
  tone = "paper",
}: {
  children: ReactNode;
  className?: string;
  tone?: "paper" | "acid" | "electric" | "hot";
}) {
  const bg = {
    paper: "bg-[var(--color-paper)]",
    acid: "bg-[var(--color-acid)]",
    electric: "bg-[var(--color-electric)] text-[var(--color-paper)]",
    hot: "bg-[var(--color-hot)] text-[var(--color-paper)]",
  }[tone];

  return (
    <div className={`brut-tile p-6 ${bg} ${className}`}>{children}</div>
  );
}
