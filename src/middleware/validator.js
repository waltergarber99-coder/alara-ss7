const { validateMSISDN } = require('../utils/validator');
const logger = require('../utils/logger');

/**
 * Middleware to validate MSISDN in request
 */
function validateMSISDNMiddleware(req, res, next) {
  const msisdn = req.params.msisdn || req.body.msisdn || req.query.msisdn;

  if (!msisdn) {
    return res.status(400).json({
      success: false,
      error: 'MSISDN required',
      message: 'MSISDN must be provided in the request',
    });
  }

  const validation = validateMSISDN(msisdn);

  if (!validation.valid) {
    logger.warn('Invalid MSISDN format', {
      msisdn,
      error: validation.error,
    });

    return res.status(400).json({
      success: false,
      error: 'Invalid MSISDN format',
      message: validation.error,
    });
  }

  // Attach normalized MSISDN to request
  req.normalizedMSISDN = validation.normalized;
  req.originalMSISDN = validation.original;

  next();
}

module.exports = {
  validateMSISDNMiddleware,
};
