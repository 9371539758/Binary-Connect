import { getSocketIdByUsername } from "./user.socket.js";

const registerDMEvents = (io, socket) => {
  // Send a direct message to a specific user
  socket.on("dm-send", ({ from, to, text }) => {
    if (!text?.trim()) return;

    const message = {
      from,
      to,
      text: text.trim(),
      timestamp: new Date(),
    };

    // Send to recipient if online
    const recipientSocketId = getSocketIdByUsername(to);
    if (recipientSocketId) {
      io.to(recipientSocketId).emit("dm-received", message);
    }

    // Echo back to sender so they see their own message
    socket.emit("dm-received", message);

    console.log(`[DM] ${from} → ${to}: ${text.trim()}`);
  });

  // Typing indicators for DM
  socket.on("dm-typing", ({ from, to }) => {
    const recipientSocketId = getSocketIdByUsername(to);
    if (recipientSocketId) {
      io.to(recipientSocketId).emit("dm-user-typing", { from });
    }
  });

  socket.on("dm-stop-typing", ({ from, to }) => {
    const recipientSocketId = getSocketIdByUsername(to);
    if (recipientSocketId) {
      io.to(recipientSocketId).emit("dm-user-stop-typing", { from });
    }
  });
};

export default registerDMEvents;
