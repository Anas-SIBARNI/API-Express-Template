import z from "zod";
import { loginSchema, registerSchema, updateSchema } from "../validators/user.validator";

export interface UserGET {
	id: number;
	name: string;
	email: string;
    role_level : number;
	registered_at: Date;
}

export interface UserWithPassword extends UserGET {
    password: string;
}

export interface UserAuth {
    id: number;
    role_level: number;
}

export type RegisterUserDTO = z.infer<typeof registerSchema>;
export type UpdateUserDTO = z.infer<typeof updateSchema>;
export type LoginUserDTO = z.infer<typeof loginSchema>;
