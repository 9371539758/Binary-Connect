// ChatApp.jsx — Legacy file, NOT used by the main app routing.
// The actual app uses: UsernameForm → RoomList → Chat components with Redux.
// This file is kept for reference only. Socket events have been aligned to match the backend.

import React, { useState, useEffect, useRef } from 'react';
import socket from '../../utils/socket.js'; // Bug 5 fix: use shared socket, no manual connect()
import "./styles/chat.scss";

export default function ChatApp() {
  const [username, setUsername] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [room, setRoom] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [newRoomName, setNewRoomName] = useState('');
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // ===== SOCKET CONNECTION =====
  // Bug 5 fix: socket is already connected by authSlice → connectSocket().
  // Do NOT call socket.connect() here again to avoid duplicate connections.
  useEffect(() => {
    if (!isLoggedIn) return;

    // Bug 3 fix: use correct backend event names
    socket.on('message-received', (data) => {
      setMessages(prev => [...prev, data]);
    });

    socket.on('user-joined', ({ username: joinedUser, message }) => {
      setMessages(prev => [...prev, {
        username: 'System',
        text: message,
        timestamp: new Date(),
      }]);
    });

    socket.on('user-left', ({ username: leftUser, message }) => {
      setMessages(prev => [...prev, {
        username: 'System',
        text: message,
        timestamp: new Date(),
      }]);
    });

    socket.on('user-typing', ({ username: typingUser }) => {
      setTypingUsers(prev => prev.includes(typingUser) ? prev : [...prev, typingUser]);
      setTimeout(() => {
        setTypingUsers(prev => prev.filter(u => u !== typingUser));
      }, 2000);
    });

    socket.on('user-stop-typing', ({ username: stoppedUser }) => {
      setTypingUsers(prev => prev.filter(u => u !== stoppedUser));
    });

    socket.on('room-joined', ({ room: joinedRoom }) => {
      setRoom(joinedRoom.id);
    });

    return () => {
      socket.off('message-received');
      socket.off('user-joined');
      socket.off('user-left');
      socket.off('user-typing');
      socket.off('user-stop-typing');
      socket.off('room-joined');
    };
  }, [isLoggedIn]);

  const handleLogin = () => {
    if (!username.trim()) {
      alert('Please enter a username');
      return;
    }
    setIsLoggedIn(true);
    setMessages([]);
    // Bug 3 fix: emit correct event name
    socket.emit('user-connected', { username: username.trim(), roomId: null });
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim() || !room) return;

    // Bug 3 fix: use correct backend event name 'message' not 'room_message'
    socket.emit('message', {
      username,
      roomId: room,
      text: inputMessage.trim(),
    });

    setInputMessage('');
  };

  const handleJoinRoom = (roomId) => {
    // Bug 3 fix: correct event name 'join-room' with correct payload shape
    socket.emit('user-connected', { username, roomId });
    socket.emit('join-room', { username, roomId });
    setMessages([]);
  };

  const handleLeaveRoom = () => {
    if (!room) return;
    socket.emit('leave-room', { username, roomId: room });
    setRoom(null);
    setMessages([]);
  };

  const handleTyping = () => {
    if (room) socket.emit('typing', { username, roomId: room });
  };

  const handleStopTyping = () => {
    if (room) socket.emit('stop-typing', { username, roomId: room });
  };

  const handleLogout = () => {
    socket.disconnect();
    setIsLoggedIn(false);
    setUsername('');
    setMessages([]);
    setRoom(null);
  };

  // ================== LOGIN SCREEN ==================
  if (!isLoggedIn) {
    return (
      <div className="login-container">
        <div className="login-box">
          <h1>💬 Chat App</h1>
          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          />
          <button onClick={handleLogin}>Join Chat</button>
          <p className="info">Enter a name to start chatting</p>
        </div>
      </div>
    );
  }

  // ================== MAIN CHAT SCREEN ==================
  return (
    <div className="chat-container">
      <header className="header">
        <div className="header-left">
          <h1>💬 Chat App</h1>
          <p className="user-info">@{username}</p>
        </div>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </header>

      <div className="chat-wrapper">
        {/* SIDEBAR */}
        <aside className="sidebar">
          {/* Rooms */}
          <div className="section">
            <h3>🏠 Rooms</h3>
            <div className="rooms-list">
              {rooms.length === 0 ? (
                <p className="empty">No rooms yet</p>
              ) : (
                rooms.map(roomItem => (
                  <button
                    key={roomItem.id}
                    className={`room-item ${room === roomItem.id ? 'active' : ''}`}
                    onClick={() => handleJoinRoom(roomItem.id)}
                  >
                    #{roomItem.name}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Create Room — Bug 3 fix: removed socket 'create_room' (not a socket event), use HTTP API */}
          <div className="section">
            <h3>➕ New Room</h3>
            <div className="create-room">
              <input
                type="text"
                placeholder="Room name"
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && setNewRoomName('')}
              />
            </div>
          </div>
        </aside>

        {/* MAIN CHAT AREA */}
        <main className="chat-main">
          {!room ? (
            <div className="empty-state">
              <h2>👋 Welcome, {username}!</h2>
              <p>Join a room to start chatting</p>
            </div>
          ) : (
            <>
              <div className="messages-header">
                <h2>🏠 #{room}</h2>
                <button onClick={handleLeaveRoom}>Leave</button>
              </div>

              <div className="messages-container">
                {messages.length === 0 ? (
                  <div className="empty-messages">
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`message ${
                        msg.username === 'System' ? 'notification' :
                        msg.username === username ? 'sent' : 'received'
                      }`}
                    >
                      {msg.username !== 'System' && <strong>{msg.username}</strong>}
                      <p>{msg.text}</p>
                      <span className="timestamp">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}

                {typingUsers.length > 0 && (
                  <div className="typing-indicator">
                    <p>{typingUsers[0]} is typing...</p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="message-input-box">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={inputMessage}
                  onChange={(e) => {
                    setInputMessage(e.target.value);
                    handleTyping();
                  }}
                  onBlur={handleStopTyping}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <button onClick={handleSendMessage}>Send</button>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}