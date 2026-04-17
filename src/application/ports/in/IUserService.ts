import { UserDTO } from "../../../domain/types";

export interface IUserService {
    getUsers(): Promise<UserDTO[]>;
    getUsersById(id: number): Promise<UserDTO>;
    registerUser(name: string, email: string, role_level: number | undefined, password: string): Promise<UserDTO>;
    updateUser(id: number, name: string | undefined, email: string | undefined, role_level: number | undefined, password: string | undefined): Promise<UserDTO>;
    deleteById(id: number): Promise<UserDTO>;
    loginUser(email: string, passwordPlain: string): Promise<{ user: UserDTO; token: string }>;
}

