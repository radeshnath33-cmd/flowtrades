import { Router } from 'express';
import { getFollowups, createFollowup, updateFollowupStatus } from '../controllers/followupController';
import { authenticateJwt, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticateJwt);

router.get('/', requireRole(['ADMIN', 'SALES']), getFollowups);
router.post('/', requireRole(['ADMIN', 'SALES']), createFollowup);
router.put('/:id/status', requireRole(['ADMIN', 'SALES']), updateFollowupStatus);

export default router;
