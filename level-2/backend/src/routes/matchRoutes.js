import { Router } from 'express';
import {
  listMatches,
  getMatch,
  createMatch,
  updateMatch,
  deleteMatch,
} from '../controllers/matchController.js';
import { validateBody, validateQuery } from '../middleware/validateRequest.js';
import {
  validateCreateMatch,
  validateUpdateMatch,
} from '../validators/matchValidator.js';
import { validateMatchQuery } from '../validators/queryValidator.js';

const router = Router();

router.get('/', validateQuery(validateMatchQuery), listMatches);
router.get('/:id', getMatch);
router.post('/', validateBody(validateCreateMatch), createMatch);
router.patch('/:id', validateBody(validateUpdateMatch), updateMatch);
router.delete('/:id', deleteMatch);

export default router;
