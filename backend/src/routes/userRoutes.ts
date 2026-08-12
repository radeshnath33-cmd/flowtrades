import { Router } from 'express';
import { getUsers, createUser, updateUser } from '../controllers/userController';
import { authenticateJwt, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticateJwt);
router.use(requireRole(['ADMIN'])); // Admin only

router.get('/', getUsers);
router.post('/', createUser);
router.put('/:id', updateUser);

export default router;
