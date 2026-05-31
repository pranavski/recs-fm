import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`Server listening on http://127.0.0.1:${env.PORT}`);
  console.log(`Login flow:        http://127.0.0.1:${env.PORT}/auth/login`);
});
