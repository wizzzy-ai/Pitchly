import { Router } from 'express';
import {
  listPitches,
  getPitch,
  createPitch,
  updatePitch,
  deletePitch,
} from '../controllers/pitchController.js';
import { validateBody, validateQuery } from '../middleware/validateRequest.js';
import {
  validateCreatePitch,
  validateUpdatePitch,
} from '../validators/pitchValidator.js';
import { validatePitchQuery } from '../validators/queryValidator.js';

const router = Router();

router.get('/', validateQuery(validatePitchQuery), listPitches);
router.get('/:id', getPitch);
router.post('/', validateBody(validateCreatePitch), createPitch);
router.patch('/:id', validateBody(validateUpdatePitch), updatePitch);
router.delete('/:id', deletePitch);

export default router;
