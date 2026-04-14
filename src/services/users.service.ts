import { UserGET } from '../db/types';
import bcrypt from 'bcrypt';

import * as userRepository from '../repositories/user.repository';

export async function getUsers(): Promise<UserGET[]> {
	return userRepository.findAll();
}

export async function getUsersById(id: number): Promise<UserGET> {
	return userRepository.findById(id);
}

export async function registerUser(
	name: string,
	email: string,
	password: string
): Promise<UserGET> {
    const hashedPassword = await bcrypt.hash(password, process.env.SALT_ROUNDS!);
	return userRepository.registerUser(name, email, hashedPassword);
}

export async function updateUser(
	id: number,
	name: string | undefined,
	email: string | undefined,
	password: string | undefined
): Promise<UserGET> {
    // If password is provided, hash it. Otherwise, keep it undefined to not update it.
    const hashedPassword = password ? await bcrypt.hash(password, process.env.SALT_ROUNDS!) : undefined;
	return userRepository.updateUser(id, name, email, hashedPassword);
}

export async function deleteById(id: number): Promise<UserGET> {
	return userRepository.deleteById(id);
}
