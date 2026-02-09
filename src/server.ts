import app from './app';
import { env } from './config/env';
import logger from './utils/logger';
import { validateEnv } from './config/env';

const PORT = typeof env.APP_PORT === 'string' ? parseInt(env.APP_PORT) : env.APP_PORT;

validateEnv();

app.listen(PORT, () => {
  logger.info(`✅ Server running on port ${PORT}`);
  logger.info(`🌍 Environment: ${env.APP_ENV}`);
});
