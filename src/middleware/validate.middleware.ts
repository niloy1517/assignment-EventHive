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


// import type { NextFunction, Request, Response } from "express";
// import { ZodType } from "zod";

// interface ValidationSchemas {
//     body?: ZodType;
//     params?: ZodType;
//     query?: ZodType;
// }

// export const validateRequest = (schema: ValidationSchemas) => {
//     return async (req: Request, res: Response, next: NextFunction) => {

//         try {
//             if(schema.body) {
//                 req.body = await schema.body.parseAsync(req.body); 
//             } else if(schema.params) {
//                 const parsed = await schema.params.parseAsync(req.query) as Request["query"];
//                 res.locals.query = parsed;
//             } else if(schema.query) {
//                 const parsed = await schema.query.parseAsync(req.params) as Request["params"];
//                 Object.assign(req.params, parsed)
//             }
            
//             next()
//         } catch (error) {
//             next(error)
//         }
//     }
// }