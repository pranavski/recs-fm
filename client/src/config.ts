const rawServerUrl = import.meta.env.VITE_SERVER_URL;
if (!rawServerUrl) {
  throw new Error(
    'VITE_SERVER_URL is not set. Create client/.env from .env.example.',
  );
}

export const SERVER_URL: string = rawServerUrl;
