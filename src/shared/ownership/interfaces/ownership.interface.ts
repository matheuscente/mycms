import type { User } from "../../../../prisma/generated/client";
import type { AuthUserDTO } from "../../DTOs/auth-user.dto";

export interface IOwnershipService {
  resolveOwnerId(
    authUser: AuthUserDTO,
    userId?: string
  ): Promise<string>

  validateOwnership(
    user: Pick<User, "id" | "role">,
    ownerId: string,
  ): void

  validateStrictOwnership(
    user: Pick<User, "id">,
    ownerId: string,
  ): void
}