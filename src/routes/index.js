const express = require('express');
const rateLimit = require('express-rate-limit');
const config = require('../config');
const { authenticateAPIKey } = require('../middleware/auth');
const { validateMSISDNMiddleware } = require('../middleware/validator');
const locationController = require('../controllers/locationController');

const router = express.Router();

// Rate limiting configuration
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: {
    success: false,
    error: 'Too many requests',
    message: 'Rate limit exceeded. Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting to all routes
router.use(limiter);

// Health check endpoint (no authentication required)
router.get('/health', locationController.healthCheck);

// Apply authentication to all routes below
router.use(authenticateAPIKey);

// Single MSISDN location lookup
router.get(
  '/location/:msisdn',
  validateMSISDNMiddleware,
  locationController.getLocation
);

// Batch MSISDN location lookup
router.post('/location/batch', locationController.getBatchLocations);

// Invalidate cache for MSISDN
router.delete(
  '/location/:msisdn/cache',
  validateMSISDNMiddleware,
  locationController.invalidateCache
);

// API info endpoint
router.get('/info', (req, res) => {
  res.json({
    success: true,
    api: {
      name: 'MSISDN Location API',
      version: '1.0.0',
      description: 'Real-time MSISDN location retrieval service',
      endpoints: {
        health: 'GET /health',
        location: 'GET /location/:msisdn',
        batch: 'POST /location/batch',
        invalidateCache: 'DELETE /location/:msisdn/cache',
      },
      provider: config.locationProvider.type,
    },
  });
});

module.exports = router;
