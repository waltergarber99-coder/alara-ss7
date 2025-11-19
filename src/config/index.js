require('dotenv').config();

module.exports = {
  server: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development',
  },

  api: {
    keyHeader: process.env.API_KEY_HEADER || 'X-API-Key',
    keys: process.env.API_KEYS ? process.env.API_KEYS.split(',') : [],
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  },

  locationProvider: {
    type: process.env.LOCATION_PROVIDER || 'mock',
    hlrLookup: {
      apiUrl: process.env.HLR_LOOKUP_API_URL,
      apiKey: process.env.HLR_LOOKUP_API_KEY,
    },
    ss7Gateway: {
      host: process.env.SS7_GATEWAY_HOST || 'localhost',
      port: parseInt(process.env.SS7_GATEWAY_PORT) || 2905,
      username: process.env.SS7_GATEWAY_USERNAME,
      password: process.env.SS7_GATEWAY_PASSWORD,
    },
  },

  redis: {
    enabled: process.env.REDIS_ENABLED === 'true',
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    cacheTTL: parseInt(process.env.CACHE_TTL_SECONDS) || 300,
  },

  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || 'logs/app.log',
  },
};
