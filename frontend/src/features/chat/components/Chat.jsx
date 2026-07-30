import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addMessage, addTypingUser, removeTypingUser, clearMessages } from "../chatSlice.js";
import { openDM } from "../dmSlice.js";
import socket from "../../../utils/socket.js";
import MessageList from "./MessageList.jsx";
import MessageInput from "./MessageInput.jsx";
import TypingIndicator from "./TypingIndicator.jsx";
import DirectMessage from "./DirectMessage.jsx";
import "./Chat.scss";

const Chat = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentRoom } = useSelector((state) => state.rooms);
  const { username } = useSelector((state) => state.auth);
  const activeChat = useSelector((state) => state.dm.activeChat);

  const [roomMembers, setRoomMembers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    if (!currentRoom || !username) return;

    // ── 1. Register ALL listeners FIRST ─────────────────────────────────────
    // This prevents the race condition where the server replies before
    // the client has set up its listeners.

    // Fired for the joining user — gives the fresh member list
    const onRoomJoined = ({ room }) => {
      setRoomMembers([...(room.members || [])]);
    };

    // Someone new joined → add them instantly
    const onUserJoined = ({ username: joinedUser, message }) => {
      dispatch(addMessage({ username: "System", text: message, timestamp: new Date() }));
      setRoomMembers((prev) =>
        prev.includes(joinedUser) ? prev : [...prev, joinedUser]
      );
    };

    // Someone left → remove instantly
    const onUserLeft = ({ username: leftUser, message }) => {
      dispatch(addMessage({ username: "System", text: message, timestamp: new Date() }));
      setRoomMembers((prev) => prev.filter((u) => u !== leftUser));
    };

    // Authoritative full-list sync from backend
    const onRoomMembers = ({ members }) => {
      setRoomMembers([...members]);
    };

    // Global online users
    const onUsersList = (users) => {
      setOnlineUsers(users);
    };

    const onMessageReceived = (message) => dispatch(addMessage(message));
    const onUserTyping = ({ username: u }) => dispatch(addTypingUser(u));
    const onUserStopTyping = ({ username: u }) => dispatch(removeTypingUser(u));

    socket.on("room-joined", onRoomJoined);
    socket.on("user-joined", onUserJoined);
    socket.on("user-left", onUserLeft);
    socket.on("room-members", onRoomMembers);
    socket.on("users-list", onUsersList);
    socket.on("message-received", onMessageReceived);
    socket.on("user-typing", onUserTyping);
    socket.on("user-stop-typing", onUserStopTyping);

    // ── 2. NOW emit join-room — listeners are guaranteed to be ready ─────────
    socket.emit("join-room", { username, roomId: currentRoom.id });

    return () => {
      socket.off("room-joined", onRoomJoined);
      socket.off("user-joined", onUserJoined);
      socket.off("user-left", onUserLeft);
      socket.off("room-members", onRoomMembers);
      socket.off("users-list", onUsersList);
      socket.off("message-received", onMessageReceived);
      socket.off("user-typing", onUserTyping);
      socket.off("user-stop-typing", onUserStopTyping);
    };
  }, [currentRoom?.id, username, dispatch]);

  const handleLeaveRoom = () => {
    socket.emit("leave-room", { username, roomId: currentRoom?.id });
    dispatch(clearMessages());
    navigate("/rooms");
  };

  // Users who are online but NOT in this room
  const onlineElsewhere = onlineUsers.filter(
    (u) => u !== username && !roomMembers.includes(u)
  );

  if (!currentRoom) return <p>Loading room...</p>;

  return (
    <div className="chat-layout">
      {/* ── Main Chat Area ── */}
      <div className="chat-main-area">
        <div className="chat-header">
          <h2># {currentRoom.name}</h2>
          <button className="leave-btn" onClick={handleLeaveRoom}>← Leave Room</button>
        </div>

        <MessageList />
        <TypingIndicator />
        <MessageInput />
      </div>

      {/* ── Members Sidebar ── */}
      <aside className="members-sidebar">
        {/* In-Room Members */}
        <div className="members-header">
          <h3>In Room ({roomMembers.length})</h3>
        </div>
        <div className="members-list">
          {roomMembers.length === 0 ? (
            <p className="empty-hint">No one here yet</p>
          ) : (
            roomMembers.map((member) => (
              <div key={member} className="member-item">
                <span className="status-dot green" />
                <span className="member-name">
                  {member}
                  {member === username && <span className="you-tag"> (you)</span>}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Online Elsewhere */}
        {onlineElsewhere.length > 0 && (
          <>
            <div className="members-header online-elsewhere-header">
              <h3>Online ({onlineElsewhere.length})</h3>
            </div>
            <div className="members-list">
              {onlineElsewhere.map((user) => (
                <div
                  key={user}
                  className="member-item member-item--clickable"
                  onClick={() => dispatch(openDM(user))}
                  title={`Send DM to ${user}`}
                >
                  <span className="status-dot purple" />
                  <span className="member-name">{user}</span>
                  <span className="dm-chip">DM</span>
                </div>
              ))}
            </div>
          </>
        )}
      </aside>

      {/* ── DM Floating Panel ── */}
      {activeChat && <DirectMessage />}
    </div>
  );
};

export default Chat;