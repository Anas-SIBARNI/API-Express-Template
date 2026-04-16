import { Request, Response } from 'express';
import { LoginUserDTO, RegisterUserDTO, UpdateUserDTO, UserGET } from '../infrastructure/types';
import UserService from '../application/services/UserService';

export default class UserController {
	constructor(private readonly userService: UserService) {}

	// GET /users
	getUsers = async (req: Request, res: Response) => {
		const users: UserGET[] = await this.userService.getUsers();
		res.json(users);
	}

	// GET /users/:id
	getUsersById = async (req: Request, res: Response) => {
		const { id } = req.params;
		const user: UserGET = await this.userService.getUsersById(Number(id));
		res.json(user);
	}

	// POST /users/register
	registerUser = async (req: Request, res: Response) => {
		const { name, email, role_level, password } = req.body as RegisterUserDTO;
		const registered: UserGET = await this.userService.registerUser(
			name,
			email,
			role_level,
			password
		);
		res.status(201).json(registered);
	}

	// PATCH /users/:id
	updateUser = async (req: Request, res: Response) => {
		const { id } = req.params;
		const { name, email, role_level, password } = req.body as UpdateUserDTO;
		const updated: UserGET = await this.userService.updateUser(
			Number(id),
			name,
			email,
			role_level,
			password
		);
		res.json(updated);
	}

	// DELETE /users/:id
	deleteUser = async (req: Request, res: Response) => {
		const { id } = req.params;
		const deleted: UserGET = await this.userService.deleteById(Number(id));
		res.json({ message: 'Deleted', user: deleted });
	}

	// POST /users/login
	login = async (req: Request, res: Response) => {
		const { email, password } = req.body as LoginUserDTO;
		const userAndToken = await this.userService.loginUser(email, password);
		res.json(userAndToken);
	}
}
