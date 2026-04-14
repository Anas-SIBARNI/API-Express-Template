export interface UserGET {
	id: number;
	name: string;
	email: string;
    role_level : number;
	registered_at: Date;
}

export interface RegisterUserDto {
	name: string;
	email: string;
    role_level?: number;
	password: string;
}

export interface UpdateUserDto {
	name?: string;
	email?: string;
    role_level?: number;
	password?: string;
}
