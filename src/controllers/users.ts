import { Request, Response } from 'express'
import sql from '../db'
import { RegisterUserDto, UpdateUserDto, User } from '../db/types'

// GET /users
export async function getUsers(req: Request, res: Response) {
    try {
        const users = await sql<User[]>`SELECT * FROM users ORDER BY id`;
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
}

// GET /users/:id
export async function getUsersById(req: Request, res: Response) {
    const { id } = req.params;
    try {
        const [user] = await sql<User[]>`SELECT * FROM users WHERE id = ${id}`;
        if (!user) res.status(404).json({ error: "Utilisateur introuvable" });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' })
    }
}

// POST /users
export async function registerUser(req: Request, res: Response) {
    const { name, email, password } = req.body as RegisterUserDto
    if (!name || !email || !password) {
        return res.status(400).json({ error: 'name, email et password sont requis' })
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
            return res.status(409).json({ error: 'Email déjà utilisé' })
        }
        res.status(500).json({ error: 'Erreur serveur' })
    }
}

// PATCH /users/:id
export async function updateUser(req: Request, res: Response) {
    const { id } = req.params
    const { name, email, password } = req.body as UpdateUserDto
    if (!name && !email && !password) {
        return res.status(400).json({ error: 'Il faut au moins un champ à modifier' })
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
        if (!updated) return res.status(404).json({ error: 'Utilisateur introuvable' })
        res.json(updated)
    } catch (err: any) {
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Email déjà utilisé' })
        }
        res.status(500).json({ error: 'Erreur serveur' })
    }
}

// DELETE /users/:id
export async function deleteUser(req: Request, res: Response) {
    const { id } = req.params
    try {
      const [deleted] = await sql<User[]>`
        DELETE FROM users WHERE id = ${id} RETURNING *
      `
      if (!deleted) return res.status(404).json({ error: 'Utilisateur introuvable' })
      res.json({ message: 'Supprimé', user: deleted })
    } catch (err) {
      res.status(500).json({ error: 'Erreur serveur' })
    }
  }