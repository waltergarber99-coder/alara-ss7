const redis = require('redis');
const config = require('../config');
const logger = require('../utils/logger');

class CacheService {
  constructor() {
    this.client = null;
    this.enabled = config.redis.enabled;
  }

  /**
   * Initialize Redis connection
   */
  async connect() {
    if (!this.enabled) {
      logger.info('Cache service disabled');
      return;
    }

    try {
      this.client = redis.createClient({
        socket: {
          host: config.redis.host,
          port: config.redis.port,
        },
        password: config.redis.password,
      });

      this.client.on('error', (err) => {
        logger.error('Redis Client Error', err);
      });

      await this.client.connect();
      logger.info('Connected to Redis cache');
    } catch (error) {
      logger.error('Failed to connect to Redis', error);
      this.enabled = false;
    }
  }

  /**
   * Get cached location data
   * @param {string} msisdn - The MSISDN to lookup
   * @returns {object|null} - Cached location data or null
   */
  async get(msisdn) {
    if (!this.enabled || !this.client) {
      return null;
    }

    try {
      const key = `location:${msisdn}`;
      const data = await this.client.get(key);

      if (data) {
        logger.info('Cache hit', { msisdn });
        return JSON.parse(data);
      }

      logger.info('Cache miss', { msisdn });
      return null;
    } catch (error) {
      logger.error('Cache get error', { msisdn, error: error.message });
      return null;
    }
  }

  /**
   * Set location data in cache
   * @param {string} msisdn - The MSISDN
   * @param {object} data - Location data to cache
   * @param {number} ttl - Time to live in seconds (optional)
   */
  async set(msisdn, data, ttl = null) {
    if (!this.enabled || !this.client) {
      return;
    }

    try {
      const key = `location:${msisdn}`;
      const value = JSON.stringify(data);
      const cacheTTL = ttl || config.redis.cacheTTL;

      await this.client.setEx(key, cacheTTL, value);
      logger.info('Cache set', { msisdn, ttl: cacheTTL });
    } catch (error) {
      logger.error('Cache set error', { msisdn, error: error.message });
    }
  }

  /**
   * Delete cached data
   * @param {string} msisdn - The MSISDN
   */
  async delete(msisdn) {
    if (!this.enabled || !this.client) {
      return;
    }

    try {
      const key = `location:${msisdn}`;
      await this.client.del(key);
      logger.info('Cache deleted', { msisdn });
    } catch (error) {
      logger.error('Cache delete error', { msisdn, error: error.message });
    }
  }

  /**
   * Disconnect from Redis
   */
  async disconnect() {
    if (this.client) {
      await this.client.quit();
      logger.info('Disconnected from Redis cache');
    }
  }
}

module.exports = new CacheService();
