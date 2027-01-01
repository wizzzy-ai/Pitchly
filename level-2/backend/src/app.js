import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { requestLogger } from './middleware/logger.js';
import { notFoundHandler } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import { getRoot } from './controllers/apiController.js';
import apiRoutes from './routes/apiRoutes.js';
import pitchRoutes from './routes/pitchRoutes.js';
import matchRoutes from './routes/matchRoutes.js';

const app = express();

app.use(cors({
  origin(origin, callback) {
    if (!origin || config.frontendOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(null, false);
  },
}));
app.use(express.json());
app.use(requestLogger);

app.get('/', getRoot);
app.use('/api', apiRoutes);
app.use('/api/pitches', pitchRoutes);
app.use('/api/matches', matchRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
