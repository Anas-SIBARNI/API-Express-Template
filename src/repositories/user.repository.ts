import sql from "../db";
import { User } from "../db/types";

export async function findAll(): Promise<User[]> {
  const users: User[] = await sql<User[]>`SELECT * FROM users ORDER BY id`;
  return users;
}

export async function findById(id: number): Promise<User> {
  const [user] = await sql<User[]>`SELECT * FROM users WHERE id = ${id}`;
  return user;
}

export async function registerUser(name: string, email: string, password: string): Promise<User> {
  const [registered] = await sql<User[]>`
    INSERT INTO users (name, email, password)
    VALUES (${name}, ${email}, ${password})
    RETURNING *
  `;
  return registered;
}
