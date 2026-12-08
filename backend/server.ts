import { createApiApp } from './app.ts';
import { env } from './config/env.ts';

const app = createApiApp();

app.listen(env.port, '0.0.0.0', () => {
  console.log(`AOI PAWS backend listening on http://localhost:${env.port}`);
});
