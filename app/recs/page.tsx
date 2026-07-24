import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/brutalist/Badge";
import { Card } from "@/components/brutalist/Card";
import { GenerateButton } from "@/components/GenerateButton";
import { getSession } from "@/lib/session";
import { latestRecommendationSet } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const badgeTones = ["acid", "hot", "electric", "mint"] as const;

export default async function RecsPage() {
  const session = await getSession();
  if (!session) redirect("/");

  const set = await latestRecommendationSet(session.spotifyUserId);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <nav className="mb-10 flex items-center justify-between">
        <Link
          href="/"
          className="brut-tile bg-[var(--color-ink)] px-3 py-1 text-[var(--color-acid)] font-display font-bold uppercase text-lg"
        >
          RECS.FM
        </Link>
        <form action="/api/auth/logout" method="post">
          <button
            type="submit"
            className="mono text-sm font-bold uppercase underline decoration-[3px] underline-offset-4"
          >
            log out
          </button>
        </form>
      </nav>

      <header className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mono mb-3 text-sm font-bold uppercase opacity-70">
            listening as {session.spotifyUserId}
          </p>
          <h1>Your recs.</h1>
        </div>
        <GenerateButton hasExisting={set !== null} />
      </header>

      {set ? (
        <>
          <Card tone="acid" className="mb-10">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="ink">taste summary</Badge>
              <Badge tone="ink">{set.model}</Badge>
              <span className="mono text-xs font-bold uppercase opacity-70">
                {new Date(set.createdAt).toLocaleString()}
              </span>
            </div>
            <p className="mt-4 font-display text-2xl leading-tight md:text-3xl">
              {set.tasteSummary}
            </p>
          </Card>

          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {set.recommendations.map((r, i) => (
              <li key={`${r.artist}-${r.track}`}>
                <Card className="h-full">
                  <div className="flex items-start justify-between gap-3">
                    <span className="mono text-3xl font-bold opacity-40">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <Badge tone={badgeTones[i % badgeTones.length]}>
                      {r.confidence}% conf.
                    </Badge>
                  </div>
                  <h2 className="mt-2 text-3xl leading-tight">{r.track}</h2>
                  <p className="mono mt-1 text-sm font-bold uppercase opacity-80">
                    {r.artist}
                  </p>
                  <p className="mt-4 leading-snug">{r.reasoning}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {r.tags.map((t) => (
                      <Badge key={t}>{t}</Badge>
                    ))}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <Card className="text-center">
          <Badge tone="acid">no set yet</Badge>
          <h2 className="mt-4">Hit generate. First run takes a few seconds.</h2>
          <p className="mono mt-3 text-sm uppercase opacity-70">
            we'll pull your top 30 tracks · top 30 artists · last 30 plays
          </p>
        </Card>
      )}
    </main>
  );
}
