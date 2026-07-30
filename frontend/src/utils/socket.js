import { io } from "socket.io-client";

const socket = io("http://localhost:3000", {
  autoConnect: false,
  reconnection: true,
});

export const connectSocket = (username) => {
  socket.auth = { username };

  // Remove old listener to avoid duplicates on re-connect
  socket.off("connect");

  // Emit user-connected every time socket connects (or reconnects)
  socket.on("connect", () => {
    socket.emit("user-connected", { username });
  });

  // If already connected (edge case), emit immediately
  if (socket.connected) {
    socket.emit("user-connected", { username });
  } else {
    socket.connect();
  }
};

export const disconnectSocket = () => {
  socket.disconnect();
};

export default socket;