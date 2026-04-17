import { Request, Response } from 'express';
import { LoginUserDTO, RegisterUserDTO, UpdateUserDTO } from '../../../types';
import { UserDTO } from '../../../../domain/types';
import { IUserService } from '../../../../application/ports/in/IUserService';

export default class UserController {
	constructor(private readonly userService: IUserService) {}

	// GET /users
	getUsers = async (req: Request, res: Response) => {
		const users: UserDTO[] = await this.userService.getUsers();
		res.json(users);
	}

	// GET /users/:id
	getUsersById = async (req: Request, res: Response) => {
		const { id } = req.params;
		const user: UserDTO = await this.userService.getUsersById(Number(id));
		res.json(user);
	}

	// POST /users/register
	registerUser = async (req: Request, res: Response) => {
		const { name, email, role_level, password } = req.body as RegisterUserDTO;
		const registered: UserDTO = await this.userService.registerUser(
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
		const updated = await this.userService.updateUser(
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
		const deleted = await this.userService.deleteById(Number(id));
		res.json({ message: 'Deleted', user: deleted });
	}

	// POST /users/login
	login = async (req: Request, res: Response) => {
		const { email, password } = req.body as LoginUserDTO;
		const userAndToken = await this.userService.loginUser(email, password);
		res.json(userAndToken);
	}
}
