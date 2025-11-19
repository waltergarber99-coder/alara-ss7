const locationService = require('../services/locationService');
const logger = require('../utils/logger');

/**
 * Get location for a single MSISDN
 */
async function getLocation(req, res) {
  try {
    const msisdn = req.normalizedMSISDN;
    const skipCache = req.query.skipCache === 'true';
    const format = req.query.format || 'full'; // full or minimal

    logger.info('Location request received', {
      msisdn,
      skipCache,
      format,
      ip: req.ip,
    });

    const locationData = await locationService.getLocation(msisdn, {
      skipCache,
      format,
    });

    res.json({
      success: true,
      data: locationData,
    });
  } catch (error) {
    logger.error('Location request failed', {
      msisdn: req.normalizedMSISDN,
      error: error.message,
    });

    res.status(500).json({
      success: false,
      error: 'Location lookup failed',
      message: error.message,
    });
  }
}

/**
 * Get locations for multiple MSISDNs (batch request)
 */
async function getBatchLocations(req, res) {
  try {
    const { msisdns } = req.body;

    if (!Array.isArray(msisdns) || msisdns.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request',
        message: 'msisdns must be a non-empty array',
      });
    }

    if (msisdns.length > 100) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request',
        message: 'Maximum 100 MSISDNs allowed per batch request',
      });
    }

    const skipCache = req.query.skipCache === 'true';
    const format = req.query.format || 'full';

    logger.info('Batch location request received', {
      count: msisdns.length,
      skipCache,
      format,
      ip: req.ip,
    });

    const results = await locationService.getBatchLocations(msisdns, {
      skipCache,
      format,
    });

    const successCount = results.filter((r) => r.success).length;
    const failureCount = results.length - successCount;

    res.json({
      success: true,
      summary: {
        total: results.length,
        successful: successCount,
        failed: failureCount,
      },
      data: results,
    });
  } catch (error) {
    logger.error('Batch location request failed', {
      error: error.message,
    });

    res.status(500).json({
      success: false,
      error: 'Batch location lookup failed',
      message: error.message,
    });
  }
}

/**
 * Invalidate cache for an MSISDN
 */
async function invalidateCache(req, res) {
  try {
    const msisdn = req.normalizedMSISDN;

    logger.info('Cache invalidation request received', {
      msisdn,
      ip: req.ip,
    });

    await locationService.invalidateCache(msisdn);

    res.json({
      success: true,
      message: 'Cache invalidated successfully',
      msisdn,
    });
  } catch (error) {
    logger.error('Cache invalidation failed', {
      msisdn: req.normalizedMSISDN,
      error: error.message,
    });

    res.status(500).json({
      success: false,
      error: 'Cache invalidation failed',
      message: error.message,
    });
  }
}

/**
 * Health check endpoint
 */
async function healthCheck(req, res) {
  try {
    const health = await locationService.healthCheck();

    const status = health.healthy ? 200 : 503;

    res.status(status).json({
      success: health.healthy,
      timestamp: new Date().toISOString(),
      ...health,
    });
  } catch (error) {
    logger.error('Health check failed', {
      error: error.message,
    });

    res.status(503).json({
      success: false,
      error: 'Health check failed',
      message: error.message,
    });
  }
}

module.exports = {
  getLocation,
  getBatchLocations,
  invalidateCache,
  healthCheck,
};
