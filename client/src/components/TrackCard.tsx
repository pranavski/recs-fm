import type { SpotifyTrack } from '../types/spotify';
import { pickImage } from './pickImage';

interface Props {
  readonly track: SpotifyTrack;
  readonly rank: number;
}

export function TrackCard({ track, rank }: Props) {
  const image = pickImage(track.album.images, 300);
  const artistNames = track.artists.map((a) => a.name).join(', ');

  return (
    <a
      className="card"
      href={track.external_urls.spotify}
      target="_blank"
      rel="noreferrer"
    >
      <div className="card__art">
        {image ? (
          <img src={image.url} alt="" loading="lazy" />
        ) : (
          <div className="card__art--placeholder" />
        )}
        <span className="card__rank">{rank}</span>
      </div>
      <div className="card__body">
        <div className="card__title">{track.name}</div>
        <div className="card__subtitle">{artistNames}</div>
      </div>
    </a>
  );
}
