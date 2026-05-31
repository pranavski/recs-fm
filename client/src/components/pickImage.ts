import type { SpotifyImage } from '../types/spotify';

export function pickImage(
  images: readonly SpotifyImage[],
  preferredSize: number,
): SpotifyImage | null {
  if (images.length === 0) return null;
  let best = images[0]!;
  let bestDelta = Math.abs((best.width ?? 0) - preferredSize);
  for (const image of images) {
    const delta = Math.abs((image.width ?? 0) - preferredSize);
    if (delta < bestDelta) {
      best = image;
      bestDelta = delta;
    }
  }
  return best;
}
