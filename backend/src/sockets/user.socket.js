import { removeUser } from "../controllers/auth.controller.js";
import { removeMemberFromRoom } from "../controllers/room.controller.js";

// Module-level maps — persists across all socket connections
// socketId → username
const connectedUsers = new Map();
// username → socketId  (for DM routing)
const socketByUsername = new Map();

// Helper for DM module to look up a recipient's socket ID
export const getSocketIdByUsername = (username) => socketByUsername.get(username);

// Helper to get all online usernames
export const getOnlineUsernames = () => [...new Set(connectedUsers.values())];

const registerUserEvents = (io, socket) => {
  socket.on("user-connected", ({ username }) => {
    socket.username = username;
    connectedUsers.set(socket.id, username);
    socketByUsername.set(username, socket.id);

    // Broadcast updated online users list to ALL connected clients
    io.emit("users-list", [...new Set(connectedUsers.values())]);

    console.log(`✅ ${username} is online (${connectedUsers.size} total)`);
  });

  socket.on("disconnect", () => {
    const { username, roomId } = socket;

    // Remove from global online maps
    connectedUsers.delete(socket.id);
    if (username) {
      socketByUsername.delete(username);
      removeUser(username);
    }

    // Clean up room membership
    if (username && roomId) {
      removeMemberFromRoom(roomId, username);

      io.to(roomId).emit("user-left", {
        username,
        message: `${username} left the room`,
        timestamp: new Date(),
      });
    }

    // Broadcast updated online users list to ALL remaining clients
    io.emit("users-list", [...new Set(connectedUsers.values())]);

    if (username) console.log(`❌ ${username} disconnected (${connectedUsers.size} remaining)`);
  });
};

export default registerUserEvents;