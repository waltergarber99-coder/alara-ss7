const LocationData = require('../../models/location');
const { extractCountryCode } = require('../../utils/validator');
const logger = require('../../utils/logger');

/**
 * Mock location provider for testing
 * Returns simulated location data based on MSISDN
 */
class MockLocationProvider {
  constructor() {
    this.name = 'mock';
    this.delay = 500; // Simulate network delay

    // Mock database of country information
    this.countryData = {
      '1': { country: 'United States', code: 'US', mcc: '310' },
      '44': { country: 'United Kingdom', code: 'GB', mcc: '234' },
      '91': { country: 'India', code: 'IN', mcc: '404' },
      '234': { country: 'Nigeria', code: 'NG', mcc: '621' },
      '254': { country: 'Kenya', code: 'KE', mcc: '639' },
      '86': { country: 'China', code: 'CN', mcc: '460' },
      '49': { country: 'Germany', code: 'DE', mcc: '262' },
      '33': { country: 'France', code: 'FR', mcc: '208' },
      '971': { country: 'United Arab Emirates', code: 'AE', mcc: '424' },
    };

    // Mock operators
    this.operators = {
      '310': ['AT&T', 'T-Mobile', 'Verizon'],
      '234': ['EE', 'Vodafone UK', 'O2 UK'],
      '404': ['Airtel', 'Jio', 'Vodafone Idea'],
      '621': ['MTN Nigeria', 'Airtel Nigeria', 'Glo'],
      '639': ['Safaricom', 'Airtel Kenya', 'Telkom Kenya'],
      '460': ['China Mobile', 'China Unicom', 'China Telecom'],
      '262': ['Deutsche Telekom', 'Vodafone Germany', 'O2 Germany'],
      '208': ['Orange France', 'SFR', 'Bouygues Telecom'],
      '424': ['Etisalat', 'du'],
    };
  }

  /**
   * Retrieve location for MSISDN
   * @param {string} msisdn - Normalized MSISDN
   * @returns {LocationData}
   */
  async getLocation(msisdn) {
    logger.info('Mock provider: fetching location', { msisdn });

    // Simulate network delay
    await this.simulateDelay();

    const { code: countryCode, nationalNumber } = extractCountryCode(msisdn);
    const country = this.countryData[countryCode] || {
      country: 'Unknown',
      code: 'XX',
      mcc: '999',
    };

    const operators = this.operators[country.mcc] || ['Unknown Operator'];
    const operator = operators[parseInt(nationalNumber[0] || 0) % operators.length];

    // Generate mock coordinates based on MSISDN hash
    const hash = this.hashMSISDN(msisdn);
    const coordinates = this.generateMockCoordinates(hash);

    const locationData = new LocationData({
      msisdn,
      country: country.country,
      countryCode: country.code,
      networkOperator: operator,
      mcc: country.mcc,
      mnc: String(hash % 100).padStart(2, '0'),
      cellId: String(10000 + (hash % 90000)),
      lac: String(1000 + (hash % 9000)),
      latitude: coordinates.lat,
      longitude: coordinates.lng,
      accuracy: 500 + (hash % 1500), // 500-2000 meters
      city: this.getMockCity(country.country),
      region: this.getMockRegion(country.country),
      status: hash % 100 > 5 ? 'active' : 'inactive',
      roaming: hash % 10 === 0,
      provider: this.name,
    });

    logger.info('Mock provider: location retrieved', {
      msisdn,
      country: country.country,
      operator,
    });

    return locationData;
  }

  /**
   * Simulate network delay
   */
  async simulateDelay() {
    return new Promise((resolve) => setTimeout(resolve, this.delay));
  }

  /**
   * Hash MSISDN to generate consistent mock data
   */
  hashMSISDN(msisdn) {
    let hash = 0;
    for (let i = 0; i < msisdn.length; i++) {
      hash = (hash << 5) - hash + msisdn.charCodeAt(i);
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  /**
   * Generate mock coordinates based on hash
   */
  generateMockCoordinates(hash) {
    const lat = ((hash % 180000) / 1000 - 90).toFixed(6);
    const lng = ((hash % 360000) / 1000 - 180).toFixed(6);
    return { lat: parseFloat(lat), lng: parseFloat(lng) };
  }

  /**
   * Get mock city name
   */
  getMockCity(country) {
    const cities = {
      'United States': ['New York', 'Los Angeles', 'Chicago', 'Houston'],
      'United Kingdom': ['London', 'Manchester', 'Birmingham', 'Liverpool'],
      'India': ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad'],
      'Nigeria': ['Lagos', 'Abuja', 'Kano', 'Port Harcourt'],
      'Kenya': ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru'],
    };
    const cityList = cities[country] || ['Unknown City'];
    return cityList[Math.floor(Math.random() * cityList.length)];
  }

  /**
   * Get mock region name
   */
  getMockRegion(country) {
    const regions = {
      'United States': ['California', 'Texas', 'New York', 'Florida'],
      'United Kingdom': ['England', 'Scotland', 'Wales', 'Northern Ireland'],
      'India': ['Maharashtra', 'Karnataka', 'Tamil Nadu', 'Delhi'],
    };
    const regionList = regions[country] || ['Unknown Region'];
    return regionList[Math.floor(Math.random() * regionList.length)];
  }

  /**
   * Health check for provider
   */
  async healthCheck() {
    return {
      healthy: true,
      provider: this.name,
      message: 'Mock provider operational',
    };
  }
}

module.exports = MockLocationProvider;
