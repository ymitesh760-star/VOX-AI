import app from './app.js';
import { env } from './config/env.js';

app.listen(env.port, () => {
  console.log(`VOX AI backend listening on http://localhost:${env.port} (${env.nodeEnv})`);
});
