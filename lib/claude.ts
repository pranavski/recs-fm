import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { env } from "./env";
import type { SpotifyArtist, SpotifyTrack, RecentPlay } from "./spotify";

const recommendationSchema = z.object({
  recommendations: z
    .array(
      z.object({
        artist: z.string().describe("Recommended artist name"),
        track: z.string().describe("Recommended track title"),
        reasoning: z
          .string()
          .describe("2-3 sentences explaining how this connects to the user's taste"),
        confidence: z.number().min(0).max(100).describe("0-100 confidence score"),
        tags: z.array(z.string()).describe("2-4 short mood/genre tags"),
      }),
    )
    .min(6)
    .max(10),
  tasteSummary: z
    .string()
    .describe("2-3 sentence read on the user's listening identity"),
});

export type Recommendation = z.infer<typeof recommendationSchema>["recommendations"][number];
export type RecommendationSet = z.infer<typeof recommendationSchema>;

const SYSTEM_PROMPT = `You are a music recommendation critic with the taste of a thoughtful record-store clerk who has spent decades genuinely listening. You are not an algorithm reaching for adjacency; you reason about mood, era, production, songwriting, and cultural context.

Your job:
1. Read the user's listening data as evidence of a taste identity.
2. Identify the *through-lines* — recurring textures, moods, decades, scenes, production choices.
3. Recommend tracks the user probably has NOT heard but will feel like a natural extension of who they already are.
4. Every recommendation must be a real, findable track. If uncertain a track exists, pick a different one.
5. Avoid the most obvious "if you like X you'll like Y" answers. Reach for the second-order connection.

Constraints:
- Do not recommend anything already in the user's top tracks or top artists.
- Prefer diversity across your set — do not recommend three tracks by the same adjacent artist.
- Reasoning must reference specific evidence from the user's data, not generic descriptors.`;

const client = new Anthropic({ apiKey: env().ANTHROPIC_API_KEY });

type GenerateInput = {
  topTracks: SpotifyTrack[];
  topArtists: SpotifyArtist[];
  recent: RecentPlay[];
};

function compactTracks(tracks: SpotifyTrack[]): string {
  return tracks
    .map(
      (t, i) =>
        `${i + 1}. "${t.name}" — ${t.artists.map((a) => a.name).join(", ")} (${t.album.release_date.slice(0, 4)})`,
    )
    .join("\n");
}

function compactArtists(artists: SpotifyArtist[]): string {
  return artists
    .map(
      (a, i) =>
        `${i + 1}. ${a.name} — [${a.genres.slice(0, 4).join(", ") || "no tags"}]`,
    )
    .join("\n");
}

function compactRecent(recent: RecentPlay[]): string {
  return recent
    .slice(0, 15)
    .map(
      (r) =>
        `- "${r.track.name}" by ${r.track.artists.map((a) => a.name).join(", ")}`,
    )
    .join("\n");
}

export async function generateRecommendations(
  input: GenerateInput,
): Promise<RecommendationSet> {
  const userContext = [
    "## Top tracks (medium term, ~6 months)",
    compactTracks(input.topTracks),
    "",
    "## Top artists (medium term)",
    compactArtists(input.topArtists),
    "",
    "## Recently played",
    compactRecent(input.recent),
  ].join("\n");

  const response = await client.messages.parse({
    model: "claude-opus-4-7",
    max_tokens: 4000,
    thinking: { type: "adaptive" },
    system: [
      {
        type: "text",
        text: SYSTEM_PROMPT,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [
      {
        role: "user",
        content: `Here is the user's listening data.\n\n${userContext}\n\nProduce 6-10 recommendations and a short taste summary.`,
      },
    ],
    output_config: {
      format: zodOutputFormat(recommendationSchema),
    },
  });

  if (!response.parsed_output) {
    throw new Error("Claude returned no parsable recommendations");
  }
  return response.parsed_output;
}
