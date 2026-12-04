import { Pool } from "pg";
import { config } from "./env";

export const pool = new Pool({
  connectionString: config.database.connection_string,
  ssl: { rejectUnauthorized: false },
  max: 1,
  idleTimeoutMillis: 10000,
});
