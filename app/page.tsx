import Link from "next/link";
import { Badge } from "@/components/brutalist/Badge";
import { Card } from "@/components/brutalist/Card";
import { getSession } from "@/lib/session";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ auth_error?: string }>;
}) {
  const session = await getSession();
  const params = await searchParams;

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <nav className="mb-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="brut-tile bg-[var(--color-ink)] px-3 py-1 text-[var(--color-acid)] font-display font-bold uppercase text-lg">
            RECS.FM
          </div>
          <Badge tone="acid">v0.2 · claude-opus-4-7</Badge>
        </div>
        {session ? (
          <Link
            href="/recs"
            className="brut-tile brut-tile-hover bg-[var(--color-ink)] px-4 py-2 font-display font-bold uppercase text-[var(--color-paper)]"
          >
            Your recs →
          </Link>
        ) : null}
      </nav>

      <section className="grid grid-cols-1 gap-8 md:grid-cols-5">
        <div className="md:col-span-3">
          <h1 className="mb-6">
            Recommendations
            <br />
            that actually
            <br />
            <span className="bg-[var(--color-acid)] px-3">listen.</span>
          </h1>
          <p className="max-w-lg text-xl leading-snug">
            Most "for you" playlists reach for the safest adjacent artist. This
            one reads your listening history like a record-store clerk who
            actually cares — then reasons about it.
          </p>

          {params.auth_error ? (
            <div className="brut-panel-tight mt-6 inline-block bg-[var(--color-hot)] px-4 py-2 text-[var(--color-paper)]">
              <span className="mono text-sm font-bold uppercase">
                auth error: {params.auth_error}
              </span>
            </div>
          ) : null}

          <div className="mt-10 flex flex-wrap items-center gap-4">
            {session ? (
              <Link
                href="/recs"
                className="brut-tile brut-tile-hover bg-[var(--color-acid)] px-8 py-4 font-display text-xl font-bold uppercase tracking-tight"
              >
                Open your recs →
              </Link>
            ) : (
              <a
                href="/api/auth/login"
                className="brut-tile brut-tile-hover bg-[var(--color-acid)] px-8 py-4 font-display text-xl font-bold uppercase tracking-tight"
              >
                Connect Spotify →
              </a>
            )}
            <span className="mono text-sm opacity-70">
              read-only · scopes: user-top-read, recently-played
            </span>
          </div>
        </div>

        <div className="md:col-span-2">
          <Card tone="electric" className="rotate-1">
            <p className="mono mb-2 text-xs uppercase opacity-80">the pipe</p>
            <ol className="space-y-2 font-display text-lg font-bold uppercase leading-tight">
              <li>1 · pull your top tracks + artists</li>
              <li>2 · read them for through-lines</li>
              <li>3 · reason with claude opus 4.7</li>
              <li>4 · return 6–10 real, findable tracks</li>
              <li>5 · save it all in postgres</li>
            </ol>
          </Card>
        </div>
      </section>

      <section className="mt-24 grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card>
          <Badge tone="acid">01</Badge>
          <h3 className="mt-3 text-2xl">Second-order taste.</h3>
          <p className="mt-2 leading-snug">
            No "if you like X you'll like Y." Every rec cites specific evidence
            from your listening history and reaches past the obvious neighbor.
          </p>
        </Card>
        <Card>
          <Badge tone="hot">02</Badge>
          <h3 className="mt-3 text-2xl">Reasoning you can read.</h3>
          <p className="mt-2 leading-snug">
            Every recommendation ships with a 2–3 sentence rationale grounded
            in what's actually in your data, not generic descriptors.
          </p>
        </Card>
        <Card>
          <Badge tone="mint">03</Badge>
          <h3 className="mt-3 text-2xl">Kept, not thrown away.</h3>
          <p className="mt-2 leading-snug">
            Snapshots + generated sets are persisted in Postgres so you can
            revisit — and eventually watch your taste drift over time.
          </p>
        </Card>
      </section>

      <footer className="mt-24 border-t-[3px] border-[var(--color-ink)] pt-6">
        <p className="mono text-sm uppercase opacity-70">
          Built with Next.js · Spotify Web API · Claude · Supabase
        </p>
      </footer>
    </main>
  );
}
