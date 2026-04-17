import { Router } from 'express';
import UserRepositoryPostgres from '../../../out/persistence/UserRepositoryPostgres';
import UserService from '../../../../../application/services/UserService';
import { BcryptAdapter } from '../../../out/security/BcryptAdapter';
import { JwtAdapter } from '../../../out/security/JwtAdapter';
import UserController from '../UserController';
import { validate } from '../middlewares/validate';
import { loginSchema, registerSchema, updateSchema } from '../validators/user.validator';
import { createVerifyToken, requireRole} from '../middlewares/auth';

const jwtAdapter = new JwtAdapter();
const userRepository = new UserRepositoryPostgres();
const userService = new UserService(userRepository, new BcryptAdapter(), jwtAdapter);
const userController = new UserController(userService);
const verifyToken = createVerifyToken(jwtAdapter);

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
