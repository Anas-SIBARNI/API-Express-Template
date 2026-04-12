export interface User {
    id: number
    name: string
    email: string
    password: string
    registered_at: Date
}

export interface RegisterUserDto {
    name: string
    email: string
    password: string
}

export interface UpdateUserDto {
    name?: string
    email?: string
    password?: string
}