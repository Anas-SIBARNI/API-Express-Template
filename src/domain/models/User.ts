// import { AppError } from '../errors/AppError';

import { AppError } from "../../utils/errors";

export class User {
	constructor(
		public readonly id: number | undefined,
		public name: string,
		public email: string,
		public passwordHash: string,
		public roleLevel: number,
		public readonly registeredAt: Date
	) {
	}

	private validate(): void {
		if (!this.email.includes('@')) {
			throw new AppError("Invalid email.", 400);
		}
		if (this.roleLevel < 0) {
			throw new AppError("Role level cannot be negative.", 400);
		}
	}

    
	public hasAdminRights(): boolean {
		return this.roleLevel >= 4;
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