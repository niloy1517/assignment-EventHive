import express, { type Application, type Request, type Response } from "express";
import cors from "cors";
import authRoute from "./modules/auth/auth.route";
import { globalErrorHandler } from "./middleware/error.middleware";
import eventRoute from "./modules/event/event.route";
import bookingRoute from "./modules/booking/booking.route";


const app: Application = express();

app.use(express.json());
app.use(cors());


app.use('/api/v1/auth', authRoute);
app.use('/api/v1/events', eventRoute);
app.use('/api/v1/bookings', bookingRoute);


app.get("/", (req: Request, res: Response) => {
    res.send('EventHive API is running!')
})


app.use(globalErrorHandler);

export default app