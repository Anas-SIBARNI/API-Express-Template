import jwt from 'jsonwebtoken';
import { ITokenService } from '../../../../application/ports/out/ITokenService';

export class JwtAdapter implements ITokenService {
    generateToken(payload: any): string {
        return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '24h' });
    }
}