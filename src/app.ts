import express, { type Application, type Request, type Response } from "express";
import { pool } from "./config/db";
// import authRoute from "./modules/auth/auth.route";
// import { globalErrorHandler } from "./middleware/error.middleware";


const app: Application = express();

app.use(express.json())



// app.use('/api/v1/auth', authRoute);


app.get("/", (req: Request, res: Response) => {
    res.send('EventHive API is running!')
})


// app.use(globalErrorHandler);

export default app