import { UserAuth } from "../../../domain/types";

export interface ITokenService {
    generateToken(payload: UserAuth): string;
    verifyToken(token: string): UserAuth;
}