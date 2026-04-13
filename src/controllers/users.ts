import { Request, Response } from 'express'
import sql from '../db'
import { RegisterUserDto, UpdateUserDto, User } from '../db/types'
import * as userService from '../services/users.service'

// GET /users
export async function getUsers(req: Request, res: Response) {
    try {
        const users = await userService.getUsers();
        res.json(users);
    } catch (err : any) {
        res.status(500).json({ error: `Server error : ${err.message}` });
    }
}

// GET /users/:id
export async function getUsersById(req: Request, res: Response) {
    const { id } = req.params;
    try {
        const [user] = await sql<User[]>`SELECT * FROM users WHERE id = ${id}`;
        if (!user) res.status(404).json({ error: "User not found" });
        res.json(user);
    } catch (err : any) {
        res.status(500).json({ error: `Server error : ${err.message}` })
    }
}

// POST /users
export async function registerUser(req: Request, res: Response) {
    const { name, email, password } = req.body as RegisterUserDto
    if (!name || !email || !password) {
        return res.status(400).json({ error: 'name, email and password required' })
    }
    try {
        const [registered] = await sql<User[]>`
    INSERT INTO users (name, email, password)
    VALUES (${name}, ${email}, ${password})
    RETURNING *
  `
        res.status(201).json(registered)
    } catch (err: any) {
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Email already used' })
        }
        res.status(500).json({ error: `Server error : ${err.message}` })
    }
}

// PATCH /users/:id
export async function updateUser(req: Request, res: Response) {
    const { id } = req.params
    const { name, email, password } = req.body as UpdateUserDto
    if (!name && !email && !password) {
        return res.status(400).json({ error: 'One field at least needed' })
    }
    try {
        const [updated] = await sql<User[]>`
        UPDATE users
        SET
          name  = COALESCE(${name ?? null}, name),
          email = COALESCE(${email ?? null}, email),
          password = COALESCE(${password ?? null}, password)
        WHERE id = ${id}
        RETURNING *
      `
        if (!updated) return res.status(404).json({ error: 'User not found' })
        res.json(updated)
    } catch (err: any) {
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Email already used' })
        }
        res.status(500).json({ error: `Server error : ${err.message}` })
    }
}

// DELETE /users/:id
export async function deleteUser(req: Request, res: Response) {
    const { id } = req.params
    try {
      const [deleted] = await sql<User[]>`
        DELETE FROM users WHERE id = ${id} RETURNING *
      `
      if (!deleted) return res.status(404).json({ error: 'User not found' })
      res.json({ message: 'Deleted', user: deleted })
    } catch (err : any) {
      res.status(500).json({ error: `Server error : ${err.message}` })
    }
  }