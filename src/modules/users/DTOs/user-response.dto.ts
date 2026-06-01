import { UserRole } from "../types/user-role.type";

export interface UserResponseDTO {
    id: string,
    username: string,
    role: UserRole,
    createdAt: Date,
    updatedAt: Date
}