import { Router } from 'express';
import { getStockMovements, addStockIn } from '../controllers/inventoryController';
import { authenticateJwt, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticateJwt);

// Admin and Warehouse can view stock movements and perform Stock IN
router.get('/movements', requireRole(['ADMIN', 'WAREHOUSE']), getStockMovements);
router.post('/stock-in', requireRole(['ADMIN', 'WAREHOUSE']), addStockIn);

export default router;
