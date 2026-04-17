import { Request, Response, NextFunction } from 'express';
import { UserAuth } from '../../../../../domain/types';
import { ITokenService } from '../../../../../application/ports/out/ITokenService';

export interface AuthRequest extends Request {
	user?: UserAuth;
}

export function createVerifyToken(tokenService: ITokenService) {
	return (req: AuthRequest, res: Response, next: NextFunction) => {
		const token = req.headers.authorization?.split(' ')[1]; // "Bearer TOKEN" Format

		if (!token) {
			return res
				.status(401)
				.json({ error: 'Access denied. No token provided.' });
		}

		try {
			const decoded = tokenService.verifyToken(token);
			req.user = decoded;
			next();
		} catch (error) {
			console.error('Token verification error:', error);
			res.status(401).json({ error: 'Invalid or expired token.' });
		}
	};
}
export function requireRole(requiredLevel: number) {
	return (req: AuthRequest, res: Response, next: NextFunction) => {
		const userLevel = req.user?.role_level || 0;

		if (userLevel < requiredLevel) {
			return res.status(403).json({
				error: `Forbidden. Role level ${requiredLevel} required. Your level: ${userLevel}`,
			});
		}
		next();
	};
}
