export interface SpotifyTokenResponse {
  readonly access_token: string;
  readonly token_type: 'Bearer';
  readonly scope: string;
  readonly expires_in: number;
  readonly refresh_token?: string;
}

export interface SpotifyAuthError {
  readonly error: string;
  readonly error_description?: string;
}
