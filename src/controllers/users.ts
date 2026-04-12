import { Request, Response } from 'express'
import sql from '../db'
import { User } from '../db/types'

// GET /users
export async function getUsers(req: Request, res: Response) {
  try {
    const users = await sql<User[]>`SELECT * FROM users ORDER BY id`
    res.json(users)
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' })
  }
}