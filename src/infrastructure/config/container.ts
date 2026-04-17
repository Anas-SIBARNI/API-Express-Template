import UserRepositoryPostgres from '../adapters/out/persistence/UserRepositoryPostgres';
import { BcryptAdapter } from '../adapters/out/security/BcryptAdapter';
import { JwtAdapter } from '../adapters/out/security/JwtAdapter';
import UserService from '../../application/services/UserService';
import UserController from '../adapters/in/web/UserController';

// Adapters OUT
const userRepository = new UserRepositoryPostgres();
const passwordHasher = new BcryptAdapter();
const tokenService = new JwtAdapter();

// Application services
const userService = new UserService(userRepository, passwordHasher, tokenService);

// Adapters IN
const userController = new UserController(userService);

export { userController, tokenService };