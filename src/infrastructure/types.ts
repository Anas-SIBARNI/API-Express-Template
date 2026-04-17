import z from "zod";
import { loginSchema, registerSchema, updateSchema } from "./adapters/in/web/validators/user.validator";

export type RegisterUserDTO = z.infer<typeof registerSchema>;
export type UpdateUserDTO = z.infer<typeof updateSchema>;
export type LoginUserDTO = z.infer<typeof loginSchema>;
