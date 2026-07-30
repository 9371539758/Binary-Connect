import { initSocket } from "../config/socket.js";
import registerChatEvents from "./chat.socket.js";
import registerRoomEvents from "./room.socket.js";
import registerUserEvents from "./user.socket.js";
import registerDMEvents from "./dm.socket.js";

const initSockets = (server) => {
  const io = initSocket(server);

  io.on("connection", (socket) => {
    console.log(`🔌 User connected: ${socket.id}`);

    registerUserEvents(io, socket);
    registerRoomEvents(io, socket);
    registerChatEvents(io, socket);
    registerDMEvents(io, socket);
  });

  return io;
};

export default initSockets;