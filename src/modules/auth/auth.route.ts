import express from "express";
import { authController } from './auth.controller';
import { validateRequest } from "../../middleware/validate.middleware";
import { loginSchema, signupSchema } from "./auth.validation";


const authRoute = express.Router();
  
authRoute.post('/signup', validateRequest(signupSchema), authController.signup);
authRoute.post('/login', validateRequest(loginSchema), authController.login);


export default authRoute; 