import app from "./app";
import { config } from "./config/env";
import { initDatabase } from "./utils/initDB";


const PORT = config.port;

const startServer = async () => {
    await initDatabase()
   
    app.listen(PORT, () => {
      console.log(`server is running on http://localhost:5000`);
    });
  
};


startServer()