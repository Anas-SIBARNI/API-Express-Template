import sql from '../../../../db';
import { User } from '../../../../domain/models/User';
import IUserRepository from '../../../../application/ports/out/IUserRepository';

export default class UserRepositoryPostgres implements IUserRepository {
	private mapToDomain(row: any): User {
		return new User(
			row.id,
			row.name,
			row.email,
			row.password,
			row.role_level,
			row.registered_at
		);
	}
	async findAll(): Promise<User[]> {
		const rows = await sql<
			User[]
		>`SELECT id, name, email, role_level, registered_at, password FROM users ORDER BY id`;
		return rows.map(this.mapToDomain);
	}

	async findById(id: number): Promise<User | null> {
		const rows = await sql<
			User[]
		>`SELECT id, name, email, role_level, registered_at, password FROM users WHERE id = ${id}`;
		return rows.length > 0 ? this.mapToDomain(rows[0]) : null;
	}

	async registerUser(user: User): Promise<User | null> {
		const rows = await sql<User[]>`
      INSERT INTO users (name, email, password, role_level)
      VALUES (${user.name!}, ${user.email!}, ${user.passwordHash!}, ${user.roleLevel ?? 0})
      RETURNING id, name, email, role_level, registered_at, password
    `;
		return rows.length > 0 ? this.mapToDomain(rows[0]) : null;
	}

	async updateUser(user: User): Promise<User | null> {
		const rows = await sql<User[]>`
          UPDATE users
          SET
            name  = COALESCE(${user.name ?? null}, name),
            email = COALESCE(${user.email ?? null}, email),
            role_level = COALESCE(${user.roleLevel ?? null}, role_level),
            password = COALESCE(${user.passwordHash ?? null}, password)
          WHERE id = ${user.id!}
          RETURNING id, name, email, role_level, registered_at, password
        `;
		return rows.length > 0 ? this.mapToDomain(rows[0]) : null;
	}

	async deleteById(id: number): Promise<User | null> {
		const rows = await sql<User[]>`
          DELETE FROM users WHERE id = ${id} RETURNING id, name, email, role_level, registered_at, password
        `;
		return rows.length > 0 ? this.mapToDomain(rows[0]) : null;
	}

	async findByEmail(email: string): Promise<User | null> {
		const rows = await sql<User[]>`
          SELECT id, name, email, password, role_level, registered_at, password
          FROM users 
          WHERE email = ${email}
      `;
		return rows.length > 0 ? this.mapToDomain(rows[0]) : null;
	}
}
