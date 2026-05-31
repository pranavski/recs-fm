import type { SpotifyArtist } from '../types/spotify';
import { pickImage } from './pickImage';

interface Props {
  readonly artist: SpotifyArtist;
  readonly rank: number;
}

export function ArtistCard({ artist, rank }: Props) {
  const image = pickImage(artist.images, 300);

  return (
    <a
      className="card"
      href={artist.external_urls.spotify}
      target="_blank"
      rel="noreferrer"
    >
      <div className="card__art card__art--round">
        {image ? (
          <img src={image.url} alt="" loading="lazy" />
        ) : (
          <div className="card__art--placeholder" />
        )}
        <span className="card__rank">{rank}</span>
      </div>
      <div className="card__body">
        <div className="card__title">{artist.name}</div>
        {artist.genres.length > 0 && (
          <div className="card__subtitle">
            {artist.genres.slice(0, 2).join(' · ')}
          </div>
        )}
      </div>
    </a>
  );
}
