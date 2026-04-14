import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    const status = err.status || 500;
    const message = err.message || 'Internal Server Error';

    // USERS : Email already used
    if (err.code === '23505') {
        return res.status(409).json({ error: 'Email already used' });
    }

    res.status(status).json({ error: message });
};