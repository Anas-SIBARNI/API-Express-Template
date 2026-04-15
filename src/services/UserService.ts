import { UserAuth, UserGET } from '../domain/types';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

import { AppError } from '../utils/errors';
import UserRepository from '../repositories/users/UserRepository';

export default class UserService {
	constructor(private readonly userRepository: UserRepository) {}

	async getUsers(): Promise<UserGET[]> {
		return this.userRepository.findAll();
	}

	async getUsersById(id: number): Promise<UserGET> {
		const user = await this.userRepository.findById(id);
		if (!user) {
			throw new AppError('User not found', 404);
		}
		return user;
	}

	async registerUser(
		name: string,
		email: string,
		role_level: number | undefined,
		password: string
	): Promise<UserGET> {
		const hashedPassword = await bcrypt.hash(
			password,
			Number(process.env.SALT_ROUNDS!)
		);
		return this.userRepository.registerUser(
			name,
			email,
			hashedPassword,
			role_level
		);
	}

	async updateUser(
		id: number,
		name: string | undefined,
		email: string | undefined,
		role_level: number | undefined,
		password: string | undefined
	): Promise<UserGET> {
		// If password is provided, hash it. Otherwise, keep it undefined to not update it.
		const hashedPassword = password
			? await bcrypt.hash(password, Number(process.env.SALT_ROUNDS!))
			: undefined;
		return this.userRepository.updateUser(
			id,
			name,
			email,
			hashedPassword,
			role_level
		);
	}

	async deleteById(id: number): Promise<UserGET> {
		return this.userRepository.deleteById(id);
	}

	async loginUser(
		email: string,
		passwordPlain: string
	): Promise<{ user: UserGET; token: string }> {
		const user = await this.userRepository.findByEmailWithPassword(email);
		if (!user) {
			throw new AppError('User not found', 404);
		}

		const isMatch = await bcrypt.compare(passwordPlain, user.password);
		if (!isMatch) {
			throw new AppError('Invalid password', 401);
		}

		const token = jwt.sign(
			{ id: user.id, role_level: user.role_level } as UserAuth,
			process.env.JWT_SECRET!,
			{ expiresIn: '24h' }
		);

		const { password, ...userWithoutPassword } = user;

		return { user: userWithoutPassword as UserGET, token };
	}
}
