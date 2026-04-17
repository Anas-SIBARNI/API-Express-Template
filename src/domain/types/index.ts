export interface UserAuth {
    id: number;
    role_level: number;
}

 export interface UserDTO {
      id: number;
      name: string;
      email: string;
      roleLevel: number;
      registeredAt: Date;
  }