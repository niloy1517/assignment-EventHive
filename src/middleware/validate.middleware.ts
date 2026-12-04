import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";



export const validateRequest = (schema: ZodType, target: "body" | "query" | "params" = "body") => {
    return async (req: Request, res: Response, next: NextFunction) => {

        try {
            if(target === "body") {
                req.body = await schema.parseAsync(req.body); 
            } else if(target === "query") {
                const parsed = await schema.parseAsync(req.query) as Request["query"];
                res.locals.query = parsed;
            } else if(target === "params") {
                const parsed = await schema.parseAsync(req.params) as Request["params"];
                Object.assign(req.params, parsed)
            }
            
            next()
        } catch (error) {
            next(error)
        }
    }
}
