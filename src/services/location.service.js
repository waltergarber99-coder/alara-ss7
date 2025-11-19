import axios from 'axios';
import Joi from 'joi';

const msisdnSchema = Joi.string().pattern(/^\+?[1-9]\d{6,14}$/).required();

export class LocationService {
  constructor({ endpoint, apiKey }) {
    if (!endpoint) {
      throw new Error('Location service endpoint is required');
    }

    this.endpoint = endpoint.replace(/\/$/, '');
    this.apiKey = apiKey;
  }

  async lookupMsisdn(msisdn) {
    const { error, value } = msisdnSchema.validate(msisdn);
    if (error) {
      const err = new Error('MSISDN must be in E.164 format');
      err.statusCode = 400;
      throw err;
    }

    try {
      const response = await axios.get(`${this.endpoint}/location`, {
        params: { msisdn: value },
        headers: this.apiKey
          ? {
              Authorization: `Bearer ${this.apiKey}`,
            }
          : undefined,
        timeout: 8000,
      });

      return response.data;
    } catch (err) {
      if (err.response) {
        const error = new Error(
          err.response.data?.message || 'Failed to fetch location from provider'
        );
        error.statusCode = err.response.status;
        throw error;
      }

      if (err.request) {
        const error = new Error('Location provider unreachable');
        error.statusCode = 503;
        throw error;
      }

      throw err;
    }
  }
}

export const createLocationService = (config) => new LocationService(config);
