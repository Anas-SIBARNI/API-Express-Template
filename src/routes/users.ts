import { Router } from 'express';
import {
	deleteUser,
	getUsers,
	getUsersById,
	registerUser,
	updateUser,
} from '../controllers/users';

const router = Router();

router.get('/', getUsers);
router.get('/:id', getUsersById);
router.post('/', registerUser);
router.patch('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
