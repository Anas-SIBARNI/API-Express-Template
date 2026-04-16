import bcrypt from 'bcrypt';
import { IPasswordHasher } from '../../../../application/ports/out/IPasswordHasher';

export class BcryptAdapter implements IPasswordHasher {
    async hash(plain: string): Promise<string> {
        return bcrypt.hash(plain, Number(process.env.SALT_ROUNDS!));
    }

    async compare(plain: string, hashed: string): Promise<boolean> {
        return bcrypt.compare(plain, hashed);
    }
}