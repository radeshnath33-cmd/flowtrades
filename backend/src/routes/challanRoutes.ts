import { Router } from 'express';
import {
  getChallans,
  getChallanById,
  createChallan,
  confirmChallan,
  cancelChallan
} from '../controllers/challanController';
import { authenticateJwt, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticateJwt);

// All roles can view challans
router.get('/', requireRole(['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']), getChallans);
router.get('/:id', requireRole(['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']), getChallanById);

// Admin and Sales can create draft challans
router.post('/', requireRole(['ADMIN', 'SALES']), createChallan);

// Admin, Sales, Accounts can confirm challans (triggers stock deduction)
router.post('/:id/confirm', requireRole(['ADMIN', 'SALES', 'ACCOUNTS']), confirmChallan);

// Admin and Sales can cancel challans
router.post('/:id/cancel', requireRole(['ADMIN', 'SALES']), cancelChallan);

export default router;
