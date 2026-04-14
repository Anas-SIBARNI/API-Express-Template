import sql from '../db';
import { UserGET } from '../db/types';

export async function findAll(): Promise<UserGET[]> {
	const users: UserGET[] = await sql<UserGET[]>`SELECT id, name, email, registered_at FROM users ORDER BY id`;
	return users;
}

export async function findById(id: number): Promise<UserGET> {
	const [user] = await sql<UserGET[]>`SELECT id, name, email, registered_at FROM users WHERE id = ${id}`;
	return user;
}

export async function registerUser(
	name: string,
	email: string,
	password: string
): Promise<UserGET> {
	const [registered] = await sql<UserGET[]>`
    INSERT INTO users (name, email, password)
    VALUES (${name}, ${email}, ${password})
    RETURNING id, name, email, registered_at
  `;
	return registered;
}

export async function updateUser(
	id: number,
	name: string | undefined,
	email: string | undefined,
	password: string | undefined
): Promise<UserGET> {
	const [updated] = await sql<UserGET[]>`
        UPDATE users
        SET
          name  = COALESCE(${name ?? null}, name),
          email = COALESCE(${email ?? null}, email),
          password = COALESCE(${password ?? null}, password)
        WHERE id = ${id}
        RETURNING id, name, email, registered_at
      `;
	return updated;
}

export async function deleteById(id: number): Promise<UserGET> {
	const [deleted] = await sql<UserGET[]>`
        DELETE FROM users WHERE id = ${id} RETURNING id, name, email, registered_at
      `;
	return deleted;
}
