import { Router } from 'express';
import { createLocationService } from '../services/location.service.js';
import { loadConfig } from '../settings.js';

const router = Router();
const config = loadConfig();
const locationService = createLocationService(config.locationProvider);

router.get('/', async (req, res, next) => {
  try {
    const { msisdn } = req.query;
    const data = await locationService.lookupMsisdn(msisdn);

    res.json({
      msisdn,
      location: data,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
