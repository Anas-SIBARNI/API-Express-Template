import jwt from 'jsonwebtoken';
import { ITokenService } from '../../../../application/ports/out/ITokenService';
import { UserAuth } from '../../../../domain/types';

export class JwtAdapter implements ITokenService {
    generateToken(payload: UserAuth): string {
        return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '24h' });
    }
    verifyToken(token: string): UserAuth {
        return jwt.verify(token, process.env.JWT_SECRET!) as UserAuth;
    }
}