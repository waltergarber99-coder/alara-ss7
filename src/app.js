import express from 'express';
import locationRoutes from './routes/location.routes.js';
import { createLogger } from './logger.js';

const app = express();
const logger = createLogger();

app.use((req, res, next) => {
  res.locals.logger = logger;
  next();
});

app.use('/api/location', locationRoutes);

app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  const loggerInstance = res.locals.logger || logger;

  loggerInstance.error({ err, url: req.originalUrl }, 'Request failed');

  res.status(status).json({
    error: err.message || 'Internal Server Error',
  });
});

export default app;
