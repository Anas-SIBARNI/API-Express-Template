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



export async function updateUser(id: number, name: string | undefined, email: string | undefined, password: string | undefined): Promise<User> {
  const [updated] = await sql<User[]>`
        UPDATE users
        SET
          name  = COALESCE(${name ?? null}, name),
          email = COALESCE(${email ?? null}, email),
          password = COALESCE(${password ?? null}, password)
        WHERE id = ${id}
        RETURNING *
      `;
  return updated;
}

export async function deleteById(id: number): Promise<User> {
  const [deleted] = await sql<User[]>`
        DELETE FROM users WHERE id = ${id} RETURNING *
      `;
  return deleted;
}

