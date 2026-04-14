import { User } from "../db/types";

import * as userRepository from "../repositories/user.repository";

export async function getUsers(): Promise<User[]> {
  return userRepository.findAll();
}

export async function getUsersById(id: number): Promise<User> {
  return userRepository.findById(id);
}

export async function registerUser(name: string, email: string, password: string): Promise<User> {
  return userRepository.registerUser(name, email, password);
}
