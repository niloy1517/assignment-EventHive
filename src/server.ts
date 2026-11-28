import app, { initDatabase } from "./app";
import { config } from "./config/env";


const PORT = config.port;

const startServer = async () => {
    await initDatabase()
   
    app.listen(PORT, () => {
      console.log(`server is running on http://localhost:5000`);
    });
  
};


startServer()