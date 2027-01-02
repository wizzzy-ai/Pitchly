import app from './app.js';
import { config } from './config/env.js';
import { connectDatabase } from './config/database.js';

const PORT = config.port;

connectDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Pitchly API server running on http://localhost:${PORT}`);
    console.log(`Environment: ${config.nodeEnv}`);
  });
}).catch((error) => {
  console.error('MongoDB unavailable; public server will start with database-dependent routes disabled:', error.message);
  app.listen(PORT, () => {
    console.log(`Pitchly API server running at http://localhost:${PORT}`);
  });
});
