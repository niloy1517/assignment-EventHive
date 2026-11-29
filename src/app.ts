import express, { type Application, type Request, type Response } from "express";
import authRoute from "./modules/auth/auth.route";
import { globalErrorHandler } from "./middleware/error.middleware";
import eventRoute from "./modules/event/event.route";


const app: Application = express();

app.use(express.json())



app.use('/api/v1/auth', authRoute);
app.use('/api/v1/events', eventRoute);


app.get("/", (req: Request, res: Response) => {
    res.send('EventHive API is running!')
})


app.use(globalErrorHandler);

export default app