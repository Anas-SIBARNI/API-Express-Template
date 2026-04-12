import { Router } from 'express'
import {
  getUsers,
  getUsersById,
  registerUser
} from '../controllers/users'

const router = Router()

router.get('/', getUsers)
router.get('/:id', getUsersById)
router.post('/', registerUser)

export default router