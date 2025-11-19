import app from './app.js';
import { loadConfig } from './settings.js';
import { createLogger } from './logger.js';

const logger = createLogger();

const start = async () => {
  try {
    const config = loadConfig();
    const port = config.server.port;

    app.listen(port, () => {
      logger.info(`Server listening on port ${port}`);
    });
  } catch (error) {
    logger.error({ error }, 'Failed to start server');
    process.exit(1);
  }
};

start();
