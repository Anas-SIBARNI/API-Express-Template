import { Router } from 'express';
import {
	deleteUser,
	getUsers,
	getUsersById,
	registerUser,
	updateUser,
  login
} from '../controllers/users';
import { verifyToken, requireRole } from '../middlewares/auth';

const router = Router();

// Public routes
router.post('/register', registerUser);
router.post('/login', login);

// Private routes
router.get('/', verifyToken, requireRole(2), getUsers);
router.get('/:id', verifyToken, requireRole(2), getUsersById);
router.post('/', verifyToken, requireRole(2), registerUser);
router.patch('/:id', verifyToken, requireRole(2), updateUser);
router.delete('/:id', verifyToken, requireRole(2), deleteUser);


export default router;
