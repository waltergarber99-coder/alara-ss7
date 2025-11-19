import dotenv from 'dotenv';

dotenv.config();

const boolFromEnv = (value, defaultValue = false) => {
  if (value === undefined) return defaultValue;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
};

export const loadConfig = () => {
  const port = Number(process.env.PORT || 3000);

  const locationProviderEndpoint = process.env.LOCATION_PROVIDER_ENDPOINT;
  const locationProviderApiKey = process.env.LOCATION_PROVIDER_API_KEY;

  if (!locationProviderEndpoint) {
    throw new Error('LOCATION_PROVIDER_ENDPOINT is required');
  }

  return {
    server: {
      port,
    },
    locationProvider: {
      endpoint: locationProviderEndpoint,
      apiKey: locationProviderApiKey,
    },
    logging: {
      pretty: boolFromEnv(process.env.LOG_PRETTY, true),
    },
  };
};
