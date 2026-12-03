import { pool } from "../../config/db";
import { config } from "../../config/env";
import { AppError } from "../../utils/AppError";
import type { LoginResponse, User } from "./auth.interface";
import type { LoginInput, SignupInput } from "./auth.validation";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const createUser = async (payload: SignupInput): Promise<User> => {
  const { email, name, password, role } = payload;

  const existingUser = await pool.query(
    `SELECT 1 FROM users WHERE email = $1`,
    [email],
  );

  if (existingUser.rowCount && existingUser.rowCount > 0) {
    throw new AppError({statusCode: 409, message: "Email already registered"});
  }

  const hashPassword = await bcrypt.hash(password, 12);

  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *
    `,
    [name, email, hashPassword, role],
  );

  const user = result.rows[0];

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    created_at: user.created_at,
    updated_at: user.updated_at,
  };
};





export const loginUser = async (payload: LoginInput): Promise<LoginResponse> => {
  const { email, password } = payload;

  const result = await pool.query(
    `SELECT id, name, email, password, role FROM users WHERE email = $1`,
    [email],
  );

  if (result.rowCount === 0) {
    throw new AppError({statusCode: 401, message: "Invalid email or password"});
  }

  const isPasswordMatched = await bcrypt.compare(
    password,
    result.rows[0].password,
  );
 
  if (!isPasswordMatched) {
    throw new AppError({statusCode: 401, message: "Invalid email or password"});
  }

  const user = result.rows[0];

  const jwtPayload = {
    id: user.id,
    role: user.role
  };

  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: config.jwt_expires_in
  });

  return {
    token: accessToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};





export const authService = {
  createUser,
  loginUser,
};
