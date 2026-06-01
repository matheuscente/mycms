import { prismaTests } from "../../../lib/prisma-tests";
import { UserRepository } from "./user-repository"
import type { CreateUserDTO } from "../DTOs/create-user.dto";

describe('UserRepository tests', () => {
    const repository = new UserRepository(prismaTests)
    let createUserId: string
    let createdUsername: string
    const user: CreateUserDTO = {
        username: `test_${Date.now()}`,
        password: "test",
    }

    beforeAll(async () => {
        await prismaTests.$connect()
    })

    afterAll(async () => {
        await prismaTests.$disconnect()
    })

    beforeEach( async () => {
        createdUsername = `test_${Date.now()}`
        createUserId = (await repository.create({
            ...user,
            username: createdUsername
        })).id
    })

    afterEach(async () => {
        await prismaTests.user.deleteMany()
    })

    it('should create a user', async () => {
        const createdUser: CreateUserDTO = {
            username: `test_${Date.now()}`,
            password: "create test",
        }

        const userReturns =  await repository.create(createdUser)
        
        expect(userReturns).not.toBeNull()
        expect(userReturns?.username).toBe(createdUser.username)
        expect(userReturns?.id).toBeDefined()
    })

    it('should find user by username', async () => {
        const userReturns = await repository.findByUsername(createdUsername)
        expect(userReturns).not.toBeNull()
        
    })

    it('should update user', async () => {
        const updated = await repository.update(createUserId, {
           username: 'test updated' 
        })

        expect(updated.username).toBe('test updated')
    })

    it('should soft delete user', async () => {
        await repository.softDelete(createUserId)

        const deleted = await repository.findById(createUserId)

        expect(deleted?.deletedAt).not.toBeNull()
    })

        it('should update the user password', async () => {

        await repository.updatePassword(createUserId, 'new password')

        const newPassword = (await repository.findById(createUserId))?.password
        
        expect(newPassword).toBe('new password')
    })
})