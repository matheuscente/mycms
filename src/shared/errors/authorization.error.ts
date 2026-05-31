import { ErrorBase } from "./base.error";

export class AuthorizationError extends ErrorBase {
    constructor(message: string) {
        super(401, message)
    }
}