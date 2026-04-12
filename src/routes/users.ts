import { Router } from 'express'
import {
  getUsers,
  getUsersById
} from '../controllers/users'

const router = Router()

router.get('/', getUsers)
router.get('/:id', getUsersById)

export default router