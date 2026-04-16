import { AppError } from '../../domain/errors/AppError';
import { UserAuth, UserGET } from '../../infrastructure/types';

import { IPasswordHasher } from '../ports/out/IPasswordHasher';
import { ITokenService } from '../ports/out/ITokenService';
import UserRepository from '../ports/out/IUserRepository';

export default class UserService {
	constructor(
		private readonly userRepository: UserRepository,
		private readonly passwordHasher: IPasswordHasher,
		private readonly tokenService: ITokenService
	) {}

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
		const hashedPassword = await this.passwordHasher.hash(password);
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
			? await this.passwordHasher.hash(password)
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

		const isMatch = await this.passwordHasher.compare(
			passwordPlain,
			user.password
		);
		if (!isMatch) {
			throw new AppError('Invalid password', 401);
		}

		const token = this.tokenService.generateToken({
			id: user.id,
			role_level: user.role_level,
		} as UserAuth);

		const { password, ...userWithoutPassword } = user;

		return { user: userWithoutPassword as UserGET, token };
	}
}
