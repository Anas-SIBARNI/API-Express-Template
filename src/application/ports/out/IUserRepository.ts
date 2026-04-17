import { User } from "../../../domain/models/User";

export default interface IUserRepository {
	findAll(): Promise<User[]>;
	findById(id: number): Promise<User | null>;
	registerUser(
		user : User
	): Promise<User | null>;
    updateUser(
		user : User
	): Promise<User | null>;
    deleteById(id: number): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
}
