/**
 * Location data model
 */
class LocationData {
  constructor(data) {
    this.msisdn = data.msisdn;
    this.timestamp = data.timestamp || new Date().toISOString();
    this.location = {
      country: data.country || null,
      countryCode: data.countryCode || null,
      networkOperator: data.networkOperator || null,
      mcc: data.mcc || null, // Mobile Country Code
      mnc: data.mnc || null, // Mobile Network Code
      cellId: data.cellId || null,
      lac: data.lac || null, // Location Area Code
      coordinates: {
        latitude: data.latitude || null,
        longitude: data.longitude || null,
        accuracy: data.accuracy || null, // in meters
      },
      address: {
        city: data.city || null,
        region: data.region || null,
        postalCode: data.postalCode || null,
      },
    };
    this.status = data.status || 'active'; // active, inactive, unknown
    this.roaming = data.roaming || false;
    this.provider = data.provider || 'unknown';
  }

  /**
   * Converts location data to JSON response format
   */
  toJSON() {
    return {
      msisdn: this.msisdn,
      timestamp: this.timestamp,
      location: this.location,
      status: this.status,
      roaming: this.roaming,
      provider: this.provider,
    };
  }

  /**
   * Creates a minimal location response (without coordinates)
   */
  toMinimalJSON() {
    return {
      msisdn: this.msisdn,
      timestamp: this.timestamp,
      country: this.location.country,
      countryCode: this.location.countryCode,
      networkOperator: this.location.networkOperator,
      status: this.status,
      roaming: this.roaming,
    };
  }
}

module.exports = LocationData;
