import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "ink" | "ghost";

const variants: Record<Variant, string> = {
  primary: "bg-[var(--color-acid)] text-[var(--color-ink)]",
  ink: "bg-[var(--color-ink)] text-[var(--color-paper)]",
  ghost: "bg-[var(--color-paper)] text-[var(--color-ink)]",
};

type Props = ComponentProps<"button"> & {
  variant?: Variant;
  children: ReactNode;
};

export function Button({
  variant = "primary",
  className = "",
  children,
  ...rest
}: Props) {
  return (
    <button
      {...rest}
      className={`brut-tile brut-tile-hover px-6 py-3 font-display text-lg font-bold uppercase tracking-tight disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
