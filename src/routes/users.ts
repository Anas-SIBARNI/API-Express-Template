import { Router } from 'express'
import {
  getUsers,
  getUsersById,
  registerUser,
  updateUser
} from '../controllers/users'

const router = Router()

router.get('/', getUsers)
router.get('/:id', getUsersById)
router.post('/', registerUser)
router.patch('/:id', updateUser)

export default router