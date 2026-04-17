import { AppError } from '../errors/AppError';

export class User {
	public readonly id: number | undefined;
	public name: string | undefined
	public email: string | undefined;
	public passwordHash: string | undefined;
	public roleLevel: number | undefined;
	public readonly registeredAt: Date | undefined;
	constructor(
		id: number | undefined,
		name: string | undefined,
		email: string | undefined,
		passwordHash: string | undefined,
		roleLevel: number | undefined,
		registeredAt: Date | undefined
	) {
		this.id = id;
		this.name = name;
		this.email = email;
		this.passwordHash = passwordHash;
		this.roleLevel = roleLevel;
		this.registeredAt = registeredAt;
		this.validate();
	}

	private validate(): void {
		if (this.email !== undefined && !this.email.includes('@')) {
			throw new AppError('Invalid email.', 400);
		}
		if (this.roleLevel !== undefined && this.roleLevel < 0) {
			throw new AppError('Role level cannot be negative.', 400);
		}
	}

	public hasAdminRights(): boolean {
		return this.roleLevel !== undefined && this.roleLevel >= 4;
	}

	public updateProfile(name?: string, email?: string): void {
		if (name) this.name = name;
		if (email) this.email = email;
		this.validate();
	}

	public updatePassword(newPasswordHash: string): void {
		this.passwordHash = newPasswordHash;
	}
}
