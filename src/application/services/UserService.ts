import { AppError } from '../../domain/errors/AppError';
import { User } from '../../domain/models/User';
import { UserAuth, UserDTO } from '../../domain/types';
import { IUserService } from '../ports/in/IUserService';

import { IPasswordHasher } from '../ports/out/IPasswordHasher';
import { ITokenService } from '../ports/out/ITokenService';
import UserRepository from '../ports/out/IUserRepository';

export default class UserService implements IUserService {
	constructor(
		private readonly userRepository: UserRepository,
		private readonly passwordHasher: IPasswordHasher,
		private readonly tokenService: ITokenService
	) {}

	private toDTO(user: User): UserDTO {
		return {
			id: user.id!,
			name: user.name!,
			email: user.email!,
			roleLevel: user.roleLevel!,
			registeredAt: user.registeredAt!,
		};
	}

	async getUsers(): Promise<UserDTO[]> {
		const users: User[] = await this.userRepository.findAll();
		return users.map(user => this.toDTO(user));
	}

	async getUsersById(id: number): Promise<UserDTO> {
		const user = await this.userRepository.findById(id);
		if (!user) throw new AppError('User not found', 404);
		return this.toDTO(user);
	}

	async registerUser(
		name: string,
		email: string,
		role_level: number | undefined,
		password: string
	): Promise<UserDTO> {
		const hashedPassword = await this.passwordHasher.hash(password);
		const user  = await this.userRepository.registerUser(
			new User(undefined, name, email, hashedPassword, role_level, undefined)
		);
		if (!user) throw new AppError('Failed to register user', 500);
		return this.toDTO(user);
	}

	async updateUser(
		id: number,
		name: string | undefined,
		email: string | undefined,
		role_level: number | undefined,
		password: string | undefined
	): Promise<UserDTO> {
		// If password is provided, hash it. Otherwise, keep it undefined to not update it.
		const hashedPassword = password
			? await this.passwordHasher.hash(password)
			: undefined;
		const updatedUser = await this.userRepository.updateUser(
			new User(id, name, email, hashedPassword, role_level, undefined)
		);
		if (!updatedUser) throw new AppError('Failed to update user', 500);
		return this.toDTO(updatedUser);
	}

	async deleteById(id: number): Promise<UserDTO> {
		const deletedUser = await this.userRepository.deleteById(id);
		if (!deletedUser) throw new AppError('Failed to delete user', 500);
		return this.toDTO(deletedUser);
	}

	async loginUser(
		email: string,
		passwordPlain: string
	): Promise<{ user: UserDTO; token: string }> {
		const user = await this.userRepository.findByEmail(email);
		if (!user) {
			throw new AppError('User not found', 404);
		}

		const isMatch = await this.passwordHasher.compare(
			passwordPlain,
			user.passwordHash!
		);
		if (!isMatch) {
			throw new AppError('Invalid password', 401);
		}

		const token = this.tokenService.generateToken({
			id: user.id,
			role_level: user.roleLevel,
		} as UserAuth);

		return { user: this.toDTO(user), token };
	}
}
