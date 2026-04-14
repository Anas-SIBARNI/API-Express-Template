import sql from '../db'
import { User } from '../db/types'

export async function findAll(): Promise<User[]> {
    const users = await sql<User[]>`SELECT * FROM users ORDER BY id`;
    return users;
}

export async function findById(id: number): Promise<User> {
    const [user] = await sql<User[]>`SELECT * FROM users WHERE id = ${id}`;
    return user;
}