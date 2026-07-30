import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchRooms, setCurrentRoom, addRoom } from "../roomSlice.js";
import CreateRoom from "./CreateRoom.jsx";
import socket from "../../../utils/socket.js";
import { openDM } from "../../chat/dmSlice.js";
import DirectMessage from "../../chat/components/DirectMessage.jsx";
import "./RoomList.scss";

const RoomList = () => {
  const [onlineUsers, setOnlineUsers] = useState([]);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { rooms, loading, error } = useSelector((state) => state.rooms);
  const { username } = useSelector((state) => state.auth);
  const activeChat = useSelector((state) => state.dm.activeChat);

  useEffect(() => {
    dispatch(fetchRooms());

    // Real-time: receive updated list of all online users
    socket.on("users-list", (users) => {
      // Show everyone except yourself
      setOnlineUsers(users.filter((u) => u !== username));
    });

    // Real-time: someone created a new room → add it to list without refresh
    socket.on("room-created", (room) => {
      dispatch(addRoom(room));
    });

    return () => {
      socket.off("users-list");
      socket.off("room-created");
    };
  }, [dispatch, username]);

  const handleJoinRoom = (room) => {
    dispatch(setCurrentRoom(room));
    // NOTE: socket.emit("join-room") is done inside Chat.jsx useEffect
    // so the room-joined listener is always registered BEFORE the emit.
    navigate(`/chat/${room.id}`);
  };

  const handleOpenDM = (targetUser) => {
    dispatch(openDM(targetUser));
  };

  return (
    <div className="rooms-page">
      {/* ── Online Users Sidebar ── */}
      <aside className="online-sidebar">
        <div className="sidebar-header">
          <span className="dot-indicator" />
          <h3>Online ({onlineUsers.length})</h3>
        </div>
        <div className="online-users-list">
          {onlineUsers.length === 0 ? (
            <p className="empty-hint">No one else online yet</p>
          ) : (
            onlineUsers.map((user) => (
              <div
                key={user}
                className="online-user-item"
                onClick={() => handleOpenDM(user)}
                title={`Message ${user}`}
              >
                <span className="status-dot green" />
                <span className="user-name">{user}</span>
                <span className="dm-hint-badge">DM</span>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* ── Rooms Panel ── */}
      <div className="rooms-main">
        <div className="rooms-box">
          <h2>Welcome, {username} </h2>
          <p className="subtitle">Select a room to join or create a new one</p>

          <CreateRoom />

          {loading && <p className="loading-text">Loading rooms...</p>}
          {error && <p className="error">{error}</p>}

          <div className="room-list">
            {rooms.length === 0 && !loading && (
              <p className="empty-hint">No rooms yet — create one!</p>
            )}
            {rooms.map((room) => (
              <div
                key={room.id}
                className="room-item"
                onClick={() => handleJoinRoom(room)}
              >
                <span className="room-hash">#</span>
                <div className="room-info">
                  <h3>{room.name}</h3>
                  <span className="room-members">
                    {room.members?.length || 0} member{room.members?.length !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── DM Floating Panel ── */}
      {activeChat && <DirectMessage />}
    </div>
  );
};

export default RoomList;