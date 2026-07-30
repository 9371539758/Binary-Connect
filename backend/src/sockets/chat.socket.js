const registerChatEvents = (io, socket) => {
  socket.on("message", ({ username, roomId, text }) => {
    if (!text?.trim()) return;

    const message = {
      username,
      text: text.trim(),
      roomId,
      timestamp: new Date(),
    };

    io.to(roomId).emit("message-received", message);

    console.log(`[${roomId}] ${username}: ${text}`);
  });

  socket.on("typing", ({ username, roomId }) => {
    socket.to(roomId).emit("user-typing", { username });
  });

  socket.on("stop-typing", ({ username, roomId }) => {
    socket.to(roomId).emit("user-stop-typing", { username });
  });
};

export default registerChatEvents;