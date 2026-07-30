import { getIO } from "../config/socket.js";

const rooms = new Map();

// Default room
rooms.set("general", {
  id: "general",
  name: "General",
  createdAt: new Date(),
  members: [],
});

export const getRooms = (req, res) => {
  return res.status(200).json({
    rooms: [...rooms.values()],
  });
};

export const createRoom = (req, res) => {
  const { roomName } = req.body;
  const trimmed = roomName?.trim();

  if (!trimmed) {
    return res.status(400).json({ message: "Room name is required" });
  }

  const id = trimmed.toLowerCase().replace(/\s+/g, "-");

  if (rooms.has(id)) {
    return res.status(409).json({ message: "Room already exists" });
  }

  const newRoom = {
    id,
    name: trimmed,
    createdAt: new Date(),
    members: [],
  };

  rooms.set(id, newRoom);

  console.log(`✅ Room created: ${id}`);

  // Broadcast new room to ALL connected clients so everyone's list updates instantly
  try {
    const io = getIO();
    io.emit("room-created", newRoom);
  } catch {
    // socket not yet initialized (shouldn't happen in normal flow)
  }

  return res.status(201).json({
    message: "Room created successfully",
    room: newRoom,
  });
};

export const getRoom = (id) => rooms.get(id);

export const addMemberToRoom = (roomId, username) => {
  const room = rooms.get(roomId);
  if (room && !room.members.includes(username)) {
    room.members.push(username);
  }
};

export const removeMemberFromRoom = (roomId, username) => {
  const room = rooms.get(roomId);
  if (room) {
    room.members = room.members.filter((m) => m !== username);
  }
};