import type { CreateUserDTO } from "../DTOs/create-user.dto";
import type { UpdateUserDTO } from "../DTOs/update-user.dto";
import type { UserResponseDTO } from "../DTOs/user-response.dto";
import type { IUserService } from "../interfaces/user-service.interface";
import { ValidationError } from "../../../shared/errors/validation.error";
import type { IUserRepository } from "../interfaces/user-repository.interface";
import type { User } from "../../../../prisma/generated/client";
import { NotFoundError } from "../../../shared/errors/not-found.error";
import type { IHashProvider } from "../../../shared/hash/interfaces/hash-provider.interface";
import { InternalServerError } from "../../../shared/errors/internal-server.error";
import type { Isanitize } from "../../../shared/sanitize/interfaces/sanitize.interface";
//import type { ITransaction } from "../../transaction/interfaces/transaction.interface";
import type { IOwnershipService } from "../../../shared/ownership/interfaces/ownership.interface";
import type { AuthUserDTO } from "../../../shared/DTOs/auth-user.dto";

export class UserService implements IUserService {
    constructor(
        private repository: IUserRepository,
        private hasher: IHashProvider,
        private sanitize: Isanitize,
        //private transaction: ITransaction,
        private readonly ownership: IOwnershipService
    ) { }


    async updatePassword(authUser: AuthUserDTO, id: string, oldPassword: string, newPassword: string): Promise<void> {
        const user = await this.repository.findById(id)

        if (!user) throw new NotFoundError('usuário não encontrado')

        this.ownership.validateOwnership(authUser, user.id)

        const isPasswordOk = await this.hasher.compare(oldPassword, user.password)

        if (!isPasswordOk) throw new ValidationError("senha inválida!")

        const newHashedPassword = await this.hasher.hash(newPassword)

        await this.repository.updatePassword(id, newHashedPassword)
        return
    }

    async create(data: CreateUserDTO): Promise<UserResponseDTO> {

        const userExists = await this.repository.findByUsername(data.username)

        if (userExists && !(userExists.deletedAt)) {
            throw new ValidationError("Insira outro nome de usuário");
        }

        const hashedPassoword = await this.hasher.hash(data.password)

        if (hashedPassoword === data.password) throw new InternalServerError("Ocorreu um erro interno, favor contatar o suporte")

        const user = await this.repository.create({
            username: this.sanitize.sanitizeUsername(data.username),
            password: hashedPassoword
        })

        return {
            id: user.id,
            username: user.username,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            role: user.role
        }


    }

    async findById(authUser: AuthUserDTO, id: string): Promise<UserResponseDTO | null> {
        this.ownership.validateOwnership(authUser, id)

        const user: User | null = await this.repository.findById(id);
        if (!user) return null;

        return this.mapResponse(user)
    }

    async findByUsername(authUser: AuthUserDTO, username: string): Promise<UserResponseDTO | null> {

        const user = await this.repository.findByUsername(username);
        if (!user) return null;


        //não uso ownership.validateOwnership aqui para evitar falha de segurança
        if (authUser.role !== "ADMIN" && authUser.id !== user.id) {
            return null;
        }

        return this.mapResponse(user);
    }

    async update(authUser: AuthUserDTO, id: string, data: UpdateUserDTO): Promise<UserResponseDTO> {
        const user: UserResponseDTO | null = await this.findById(authUser, id);

        //validações
        if (!user) throw new NotFoundError("Usuário não encontrado");

        //não válido owner aqui pois findById já faz isso
        if (data.username) {

            const userExists = await this.repository.findByUsername(data.username)

            if (userExists && !(userExists.deletedAt)) {
                throw new ValidationError("Insira outro nome de usuário");
            }
        }


            const updateUser: UpdateUserDTO = {
                username: data.username ? this.sanitize.sanitizeUsername(data.username) : user.username
            };

            const upadatedUser = await this.repository.update(id, updateUser);

            return this.mapResponse(upadatedUser)
        
    }

    
  async softDelete(authUser: AuthUserDTO, id: string): Promise < void> {
    /*
            return this.transaction.execute(async (repositories) => {
                const user = await repositories.userRepository.findById(id);

                if (!user) throw new NotFoundError("usuario não encontrado");

                this.ownership.validateOwnership(authUser, user.id)

                //await repositories.projectRepository.deleteAllByUserId(user.id)
                //await repositories.areaRepository.softDeleteAllByUserId(user.id)
                //await repositories.technologyRepository.softDelete(id);
                //await repositories.sessionRepository.invalidateAllByUserId(user.id)
                return;
            })
    */
        }
        

  private mapResponse(user: User): UserResponseDTO {
        return {
            id: user.id,
            username: user.username,
            role: user.role,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt
        };
    }
}