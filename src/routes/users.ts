import { Router } from 'express';
import { verifyToken, requireRole } from '../middlewares/auth';
import UserRepositoryPostgres from '../repositories/users/UserRepositoryPostgres';
import UserService from '../services/UserService';
import UserController from '../controllers/UserController';

const userRepository = new UserRepositoryPostgres();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

const router = Router();

// Public routes
router.post('/register', userController.registerUser);
router.post('/login', userController.login);

// Private routes
router.get('/', verifyToken, requireRole(2), userController.getUsers);
router.get('/:id', verifyToken, requireRole(2), userController.getUsersById);
router.post('/', verifyToken, requireRole(2), userController.registerUser);
router.patch('/:id', verifyToken, requireRole(2), userController.updateUser);
router.delete('/:id', verifyToken, requireRole(2), userController.deleteUser);


export default router;
