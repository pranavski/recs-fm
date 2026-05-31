export type SpotifyTimeRange = 'short_term' | 'medium_term' | 'long_term';

export interface SpotifyImage {
  readonly url: string;
  readonly height: number | null;
  readonly width: number | null;
}

export interface SpotifyExternalUrls {
  readonly spotify: string;
}

export interface SpotifyArtist {
  readonly id: string;
  readonly name: string;
  readonly genres: readonly string[];
  readonly images: readonly SpotifyImage[];
  readonly popularity: number;
  readonly external_urls: SpotifyExternalUrls;
  readonly uri: string;
}

interface SpotifySimplifiedArtist {
  readonly id: string;
  readonly name: string;
  readonly external_urls: SpotifyExternalUrls;
  readonly uri: string;
}

export interface SpotifyAlbum {
  readonly id: string;
  readonly name: string;
  readonly images: readonly SpotifyImage[];
  readonly release_date: string;
  readonly external_urls: SpotifyExternalUrls;
}

export interface SpotifyTrack {
  readonly id: string;
  readonly name: string;
  readonly duration_ms: number;
  readonly popularity: number;
  readonly preview_url: string | null;
  readonly album: SpotifyAlbum;
  readonly artists: readonly SpotifySimplifiedArtist[];
  readonly external_urls: SpotifyExternalUrls;
  readonly uri: string;
}

export interface SpotifyPaging<T> {
  readonly href: string;
  readonly items: readonly T[];
  readonly limit: number;
  readonly next: string | null;
  readonly offset: number;
  readonly previous: string | null;
  readonly total: number;
}

export interface SpotifyApiError {
  readonly error: {
    readonly status: number;
    readonly message: string;
  };
}
