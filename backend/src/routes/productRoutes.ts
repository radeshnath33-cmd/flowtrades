import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct
} from '../controllers/productController';
import { authenticateJwt, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticateJwt);

// Admin, Sales, Warehouse can view products
router.get('/', requireRole(['ADMIN', 'SALES', 'WAREHOUSE']), getProducts);
router.get('/:id', requireRole(['ADMIN', 'SALES', 'WAREHOUSE']), getProductById);

// Admin and Warehouse can create/edit products
router.post('/', requireRole(['ADMIN', 'WAREHOUSE']), createProduct);
router.put('/:id', requireRole(['ADMIN', 'WAREHOUSE']), updateProduct);

export default router;
