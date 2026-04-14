import { Request, Response } from 'express';
import { RegisterUserDto, UpdateUserDto, UserGET } from '../db/types';
import * as userService from '../services/users.service';

// GET /users
export async function getUsers(req: Request, res: Response) {
	const users: UserGET[] = await userService.getUsers();
	res.json(users);
}

// GET /users/:id
export async function getUsersById(req: Request, res: Response) {
	const { id } = req.params;
	const user: UserGET = await userService.getUsersById(Number(id));
	res.json(user);
}

// POST /users
export async function registerUser(req: Request, res: Response) {
	const { name, email, role_level, password } = req.body as RegisterUserDto;
	if (!name || !email || !password) {
		return res.status(400).json({ error: 'name, email and password required' });
	}
	const registered: UserGET = await userService.registerUser(
		name,
		email,
        role_level,
		password
	);
	res.status(201).json(registered);
}

// PATCH /users/:id
export async function updateUser(req: Request, res: Response) {
	const { id } = req.params;
	const { name, email, role_level, password } = req.body as UpdateUserDto;
	if (!name && !email && role_level == undefined && !password) {
		return res.status(400).json({ error: 'One field at least needed' });
	}
	const updated: UserGET = await userService.updateUser(
		Number(id),
		name,
		email,
        role_level,
		password
	);
	res.json(updated);
}

// DELETE /users/:id
export async function deleteUser(req: Request, res: Response) {
	const { id } = req.params;
	const deleted: UserGET = await userService.deleteById(Number(id));
	res.json({ message: 'Deleted', user: deleted });
}

// POST /users/login
export async function login(req: Request, res: Response) {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ error: 'email and password required' });
    }

    const userAndToken = await userService.loginUser(email, password);
    res.json(userAndToken);
}