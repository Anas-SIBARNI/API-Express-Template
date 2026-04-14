import { UserGET } from '../db/types';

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
	return userRepository.registerUser(name, email, password);
}

export async function updateUser(
	id: number,
	name: string | undefined,
	email: string | undefined,
	password: string | undefined
): Promise<UserGET> {
	return userRepository.updateUser(id, name, email, password);
}

export async function deleteById(id: number): Promise<UserGET> {
	return userRepository.deleteById(id);
}
