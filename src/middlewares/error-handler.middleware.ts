import express, {type Request, type Response, type NextFunction} from "express"
import { errors } from "celebrate"
import { AuthorizationError } from "../shared/errors/authorization.error"
import { NotFoundError } from "../shared/errors/not-found.error"
import { ValidationError } from "../shared/errors/validation.error"
import { InternalServerError } from "../shared/errors/internal-server.error"

export abstract class ErrorHandler {
    static handler(app: express.Express) {
        //chama middleware do celebrate de captura de erros antes dos erros personalizados
        app.use(errors())
        app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
            if(!(err instanceof ValidationError || err instanceof NotFoundError || err instanceof AuthorizationError)) {
                new InternalServerError().send(res)
            } else {
                err.send(res)
            } 
        })

    }
}