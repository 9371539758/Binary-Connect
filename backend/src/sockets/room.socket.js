import { getRoom, addMemberToRoom, removeMemberFromRoom } from "../controllers/room.controller.js";

const registerRoomEvents = (io, socket) => {
  socket.on("join-room", ({ username, roomId }) => {
    const room = getRoom(roomId);

    if (!room) {
      socket.emit("error", { message: "Room not found" });
      return;
    }

    // Leave previous room if switching
    if (socket.roomId && socket.roomId !== roomId) {
      socket.leave(socket.roomId);
      removeMemberFromRoom(socket.roomId, username);

      const prevRoom = getRoom(socket.roomId);
      // Only notify others — not the switching user themselves
      socket.to(socket.roomId).emit("user-left", {
        username,
        message: `${username} left the room`,
        timestamp: new Date(),
      });
      if (prevRoom) {
        io.to(socket.roomId).emit("room-members", {
          roomId: socket.roomId,
          members: [...prevRoom.members],
        });
      }
    }

    // Guard: if socket is already in this room (React StrictMode double-invoke
    // or accidental double emit), skip re-broadcasting user-joined to prevent
    // duplicate system messages.
    const alreadyInRoom = socket.roomId === roomId;

    socket.join(roomId);
    socket.roomId = roomId;
    socket.username = username;

    addMemberToRoom(roomId, username);

    // ✅ Re-fetch AFTER mutation to get fresh member list
    const freshRoom = getRoom(roomId);

    // Send current room state back to the joining user only
    socket.emit("room-joined", {
      room: { ...freshRoom, members: [...freshRoom.members] },
      message: `You joined ${freshRoom.name}`,
    });

    if (!alreadyInRoom) {
      // ✅ socket.to() = everyone in the room EXCEPT the joining socket.
      // This means the joiner never sees their own "joined" message, and
      // other members see it exactly once.
      socket.to(roomId).emit("user-joined", {
        username,
        message: `${username} joined the room`,
        timestamp: new Date(),
      });
    }

    // Broadcast fresh member list to EVERYONE in the room (including joiner)
    io.to(roomId).emit("room-members", {
      roomId,
      members: [...freshRoom.members],
    });

    console.log(`${username} joined room: ${roomId} (${freshRoom.members.length} members)`);
  });

  socket.on("leave-room", ({ username, roomId }) => {
    socket.leave(roomId);
    socket.roomId = null;
    removeMemberFromRoom(roomId, username);

    // Notify everyone still in the room (excluding the one who left)
    io.to(roomId).emit("user-left", {
      username,
      message: `${username} left the room`,
      timestamp: new Date(),
    });

    // ✅ Re-fetch AFTER mutation for fresh member list
    const freshRoom = getRoom(roomId);
    if (freshRoom) {
      io.to(roomId).emit("room-members", {
        roomId,
        members: [...freshRoom.members],
      });
    }

    console.log(`${username} left room: ${roomId}`);
  });
};

export default registerRoomEvents;