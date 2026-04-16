import { UserGET, UserWithPassword } from "../../../infrastructure/types";

export default interface UserRepository {
	findAll(): Promise<UserGET[]>;
	findById(id: number): Promise<UserGET>;
	registerUser(
		name: string,
		email: string,
		password: string,
		role_level?: number
	): Promise<UserGET>;
    updateUser(
		id: number,
		name: string | undefined,
		email: string | undefined,
		password: string | undefined,
		role_level: number | undefined
	): Promise<UserGET>;
    deleteById(id: number): Promise<UserGET>;
    findByEmailWithPassword(email: string): Promise<UserWithPassword>;
}
