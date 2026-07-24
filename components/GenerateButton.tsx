"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./brutalist/Button";

export function GenerateButton({ hasExisting }: { hasExisting: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "generating">("idle");

  async function run() {
    setError(null);
    setPhase("generating");
    try {
      const res = await fetch("/api/recs", { method: "POST" });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        if (body.error === "spotify_auth") {
          window.location.href = "/api/auth/login";
          return;
        }
        throw new Error(body.error ?? "generation_failed");
      }
      startTransition(() => router.refresh());
    } catch (e) {
      setError(e instanceof Error ? e.message : "unknown_error");
    } finally {
      setPhase("idle");
    }
  }

  const busy = phase === "generating" || pending;

  return (
    <div className="flex flex-col items-end gap-2">
      <Button onClick={run} disabled={busy} variant="primary">
        {busy ? "Thinking…" : hasExisting ? "Generate new set" : "Generate recs"}
      </Button>
      {error ? (
        <span className="mono text-xs font-bold uppercase text-[var(--color-hot)]">
          error: {error}
        </span>
      ) : null}
    </div>
  );
}
