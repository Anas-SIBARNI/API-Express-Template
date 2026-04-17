import { Router } from 'express';
import { validate } from '../middlewares/validate';
import { loginSchema, registerSchema, updateSchema } from '../validators/user.validator';
import { createVerifyToken, requireRole} from '../middlewares/auth';
import { tokenService, userController } from '../../../../config/container';


const verifyToken = createVerifyToken(tokenService);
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
