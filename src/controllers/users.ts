import { Request, Response } from 'express'
import sql from '../db'
import { User } from '../db/types'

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
        if (!user) res.status(404).json( { error: "Utilisateur introuvable" } );
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur' })
    }
}