import { Router } from 'express';
import {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer
} from '../controllers/customerController';
import { authenticateJwt, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticateJwt);

// Admin, Sales, Accounts can view customers
router.get('/', requireRole(['ADMIN', 'SALES', 'ACCOUNTS']), getCustomers);
router.get('/:id', requireRole(['ADMIN', 'SALES', 'ACCOUNTS']), getCustomerById);

// Admin and Sales can create/edit customers
router.post('/', requireRole(['ADMIN', 'SALES']), createCustomer);
router.put('/:id', requireRole(['ADMIN', 'SALES']), updateCustomer);

// Admin only can delete customer
router.delete('/:id', requireRole(['ADMIN']), deleteCustomer);

export default router;
