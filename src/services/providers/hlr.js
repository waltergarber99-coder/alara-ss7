const axios = require('axios');
const LocationData = require('../../models/location');
const config = require('../../config');
const logger = require('../../utils/logger');

/**
 * HLR Lookup provider for real-time location data
 * Integrates with external HLR lookup services
 */
class HLRLookupProvider {
  constructor() {
    this.name = 'hlr_lookup';
    this.apiUrl = config.locationProvider.hlrLookup.apiUrl;
    this.apiKey = config.locationProvider.hlrLookup.apiKey;
    this.timeout = 10000; // 10 seconds
  }

  /**
   * Retrieve location for MSISDN via HLR lookup
   * @param {string} msisdn - Normalized MSISDN
   * @returns {LocationData}
   */
  async getLocation(msisdn) {
    logger.info('HLR provider: fetching location', { msisdn });

    if (!this.apiUrl || !this.apiKey) {
      throw new Error('HLR lookup service not configured');
    }

    try {
      const response = await axios.post(
        `${this.apiUrl}/lookup`,
        {
          msisdn,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: this.timeout,
        }
      );

      const data = response.data;

      // Map HLR response to LocationData model
      const locationData = new LocationData({
        msisdn,
        country: data.country_name || null,
        countryCode: data.country_code || null,
        networkOperator: data.operator_name || data.carrier || null,
        mcc: data.mcc || null,
        mnc: data.mnc || null,
        status: data.status === 'reachable' ? 'active' : 'inactive',
        roaming: data.roaming || false,
        provider: this.name,
      });

      logger.info('HLR provider: location retrieved', {
        msisdn,
        operator: locationData.location.networkOperator,
      });

      return locationData;
    } catch (error) {
      logger.error('HLR provider: lookup failed', {
        msisdn,
        error: error.message,
      });

      if (error.response) {
        throw new Error(
          `HLR lookup failed: ${error.response.data.message || error.response.statusText}`
        );
      } else if (error.request) {
        throw new Error('HLR lookup service unreachable');
      } else {
        throw new Error(`HLR lookup error: ${error.message}`);
      }
    }
  }

  /**
   * Health check for HLR provider
   */
  async healthCheck() {
    if (!this.apiUrl || !this.apiKey) {
      return {
        healthy: false,
        provider: this.name,
        message: 'HLR lookup service not configured',
      };
    }

    try {
      const response = await axios.get(`${this.apiUrl}/health`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
        timeout: 5000,
      });

      return {
        healthy: response.status === 200,
        provider: this.name,
        message: 'HLR lookup service operational',
      };
    } catch (error) {
      return {
        healthy: false,
        provider: this.name,
        message: `HLR lookup service error: ${error.message}`,
      };
    }
  }
}

module.exports = HLRLookupProvider;
