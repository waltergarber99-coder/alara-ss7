const config = require('../config');
const logger = require('../utils/logger');

/**
 * API Key authentication middleware
 */
function authenticateAPIKey(req, res, next) {
  // Skip authentication if no API keys configured
  if (!config.api.keys || config.api.keys.length === 0) {
    logger.warn('No API keys configured - authentication disabled');
    return next();
  }

  const apiKey = req.headers[config.api.keyHeader.toLowerCase()];

  if (!apiKey) {
    logger.warn('Missing API key in request', {
      ip: req.ip,
      path: req.path,
    });
    return res.status(401).json({
      success: false,
      error: 'Authentication required',
      message: `API key must be provided in ${config.api.keyHeader} header`,
    });
  }

  if (!config.api.keys.includes(apiKey)) {
    logger.warn('Invalid API key provided', {
      ip: req.ip,
      path: req.path,
    });
    return res.status(403).json({
      success: false,
      error: 'Invalid API key',
      message: 'The provided API key is not valid',
    });
  }

  logger.info('API key authenticated', {
    ip: req.ip,
    path: req.path,
  });

  next();
}

module.exports = {
  authenticateAPIKey,
};
