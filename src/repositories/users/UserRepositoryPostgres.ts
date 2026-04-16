import sql from '../../db';
import { UserGET, UserWithPassword } from '../../infrastructure/types';
import UserRepository from '../../application/ports/out/IUserRepository';

export default class UserRepositoryPostgres implements UserRepository {
	async findAll(): Promise<UserGET[]> {
		const users: UserGET[] = await sql<
			UserGET[]
		>`SELECT id, name, email, role_level, registered_at FROM users ORDER BY id`;
		return users;
	}

	async findById(id: number): Promise<UserGET> {
		const [user] = await sql<
			UserGET[]
		>`SELECT id, name, email, role_level, registered_at FROM users WHERE id = ${id}`;
		return user;
	}

	async registerUser(
		name: string,
		email: string,
		password: string,
		role_level?: number
	): Promise<UserGET> {
		const [registered] = await sql<UserGET[]>`
      INSERT INTO users (name, email, password, role_level)
      VALUES (${name}, ${email}, ${password}, ${role_level ?? 0})
      RETURNING id, name, email, role_level, registered_at
    `;
		return registered;
	}

	async updateUser(
		id: number,
		name: string | undefined,
		email: string | undefined,
		password: string | undefined,
		role_level: number | undefined
	): Promise<UserGET> {
		const [updated] = await sql<UserGET[]>`
          UPDATE users
          SET
            name  = COALESCE(${name ?? null}, name),
            email = COALESCE(${email ?? null}, email),
            role_level = COALESCE(${role_level ?? null}, role_level),
            password = COALESCE(${password ?? null}, password)
          WHERE id = ${id}
          RETURNING id, name, email, role_level, registered_at
        `;
		return updated;
	}

	async deleteById(id: number): Promise<UserGET> {
		const [deleted] = await sql<UserGET[]>`
          DELETE FROM users WHERE id = ${id} RETURNING id, name, email, role_level, registered_at
        `;
		return deleted;
	}

	async findByEmailWithPassword(email: string): Promise<UserWithPassword> {
		const [user] = await sql<UserWithPassword[]>`
          SELECT id, name, email, password, role_level, registered_at 
          FROM users 
          WHERE email = ${email}
      `;
		return user;
	}
}
