const config = require('../config');
const logger = require('../utils/logger');
const cacheService = require('./cache');
const MockLocationProvider = require('./providers/mock');
const HLRLookupProvider = require('./providers/hlr');

/**
 * Location Service - Main service for retrieving location data
 * Handles provider selection, caching, and error handling
 */
class LocationService {
  constructor() {
    this.provider = null;
    this.initializeProvider();
  }

  /**
   * Initialize the appropriate location provider
   */
  initializeProvider() {
    const providerType = config.locationProvider.type;

    logger.info('Initializing location provider', { type: providerType });

    switch (providerType) {
      case 'mock':
        this.provider = new MockLocationProvider();
        break;

      case 'hlr_lookup':
        this.provider = new HLRLookupProvider();
        break;

      case 'ss7_gateway':
        // SS7 Gateway provider would be implemented here
        logger.warn('SS7 Gateway provider not yet implemented, falling back to mock');
        this.provider = new MockLocationProvider();
        break;

      case 'cell_tower':
        // Cell tower triangulation provider would be implemented here
        logger.warn('Cell tower provider not yet implemented, falling back to mock');
        this.provider = new MockLocationProvider();
        break;

      default:
        logger.warn(`Unknown provider type: ${providerType}, using mock provider`);
        this.provider = new MockLocationProvider();
    }

    logger.info('Location provider initialized', { provider: this.provider.name });
  }

  /**
   * Get location for an MSISDN
   * @param {string} msisdn - Normalized MSISDN
   * @param {object} options - Query options
   * @returns {LocationData}
   */
  async getLocation(msisdn, options = {}) {
    const { skipCache = false, format = 'full' } = options;

    try {
      // Check cache first (unless skipped)
      if (!skipCache) {
        const cachedData = await cacheService.get(msisdn);
        if (cachedData) {
          logger.info('Returning cached location data', { msisdn });
          return {
            ...cachedData,
            cached: true,
          };
        }
      }

      // Fetch from provider
      logger.info('Fetching fresh location data', { msisdn, provider: this.provider.name });
      const locationData = await this.provider.getLocation(msisdn);

      // Cache the result
      await cacheService.set(msisdn, locationData.toJSON());

      // Return formatted data
      const result = format === 'minimal' ? locationData.toMinimalJSON() : locationData.toJSON();

      return {
        ...result,
        cached: false,
      };
    } catch (error) {
      logger.error('Failed to retrieve location', {
        msisdn,
        provider: this.provider.name,
        error: error.message,
      });

      throw error;
    }
  }

  /**
   * Batch location lookup for multiple MSISDNs
   * @param {Array<string>} msisdns - Array of normalized MSISDNs
   * @param {object} options - Query options
   * @returns {Array}
   */
  async getBatchLocations(msisdns, options = {}) {
    logger.info('Batch location lookup', { count: msisdns.length });

    const results = await Promise.allSettled(
      msisdns.map((msisdn) => this.getLocation(msisdn, options))
    );

    return results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return {
          msisdn: msisdns[index],
          success: true,
          data: result.value,
        };
      } else {
        return {
          msisdn: msisdns[index],
          success: false,
          error: result.reason.message,
        };
      }
    });
  }

  /**
   * Invalidate cached location for MSISDN
   * @param {string} msisdn - Normalized MSISDN
   */
  async invalidateCache(msisdn) {
    logger.info('Invalidating cache', { msisdn });
    await cacheService.delete(msisdn);
  }

  /**
   * Health check for location service and provider
   */
  async healthCheck() {
    const providerHealth = await this.provider.healthCheck();

    return {
      service: 'location',
      healthy: providerHealth.healthy,
      provider: {
        name: this.provider.name,
        ...providerHealth,
      },
      cache: {
        enabled: cacheService.enabled,
      },
    };
  }
}

module.exports = new LocationService();
