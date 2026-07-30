import http from "http";
import app from "./src/app.js";
import initSockets from "./src/sockets/index.js";

const startServer = async () => {
  try {
    const server = http.createServer(app);

    initSockets(server);

    server.listen(3000, () => {
      console.log("Server is running PORT 3000");
    });

  } catch (error) {
    console.log(error);
  }
};

startServer();