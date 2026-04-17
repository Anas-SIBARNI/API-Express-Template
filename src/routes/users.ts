import { Router } from 'express';
import { verifyToken, requireRole } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { registerSchema, loginSchema, updateSchema } from '../validators/user.validator';
import UserRepositoryPostgres from '../infrastructure/adapters/out/persistence/UserRepositoryPostgres';
import UserService from '../application/services/UserService';
import UserController from '../infrastructure/adapters/in/web/UserController';
import { BcryptAdapter } from '../infrastructure/adapters/out/security/BcryptAdapter';
import { JwtAdapter } from '../infrastructure/adapters/out/security/JwtAdapter';

const userRepository = new UserRepositoryPostgres();
const userService = new UserService(userRepository, new BcryptAdapter(), new JwtAdapter());
const userController = new UserController(userService);

const router = Router();

// Public routes
router.post('/register', validate(registerSchema), userController.registerUser);
router.post('/login', validate(loginSchema), userController.login);

// Private routes
router.get('/', verifyToken, requireRole(2), userController.getUsers);
router.get('/:id', verifyToken, requireRole(2), userController.getUsersById);
router.patch('/:id', verifyToken, requireRole(2), validate(updateSchema), userController.updateUser);
router.delete('/:id', verifyToken, requireRole(2), userController.deleteUser);


export default router;
