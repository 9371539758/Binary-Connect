import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { closeDM, addDMMessage, setDMTyping } from "../dmSlice.js";
import socket from "../../../utils/socket.js";
import "./DirectMessage.scss";

const DirectMessage = () => {
  const dispatch = useDispatch();
  const { activeChat, conversations, typingUsers } = useSelector((state) => state.dm);
  const { username } = useSelector((state) => state.auth);

  const [text, setText] = useState("");
  const messagesEndRef = useRef(null);
  const typingTimeout = useRef(null);

  const messages = conversations[activeChat] || [];
  const isTyping = typingUsers[activeChat];

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Socket listeners for DM
  useEffect(() => {
    const handleDMReceived = (message) => {
      // Only process messages relevant to this conversation
      if (message.from === activeChat || message.to === activeChat || message.from === username) {
        dispatch(addDMMessage(message));
      }
    };

    const handleTyping = ({ from }) => {
      if (from === activeChat) dispatch(setDMTyping({ from, isTyping: true }));
    };

    const handleStopTyping = ({ from }) => {
      if (from === activeChat) dispatch(setDMTyping({ from, isTyping: false }));
    };

    socket.on("dm-received", handleDMReceived);
    socket.on("dm-user-typing", handleTyping);
    socket.on("dm-user-stop-typing", handleStopTyping);

    return () => {
      socket.off("dm-received", handleDMReceived);
      socket.off("dm-user-typing", handleTyping);
      socket.off("dm-user-stop-typing", handleStopTyping);
    };
  }, [activeChat, username, dispatch]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    socket.emit("dm-send", { from: username, to: activeChat, text });
    setText("");

    // Stop typing
    clearTimeout(typingTimeout.current);
    socket.emit("dm-stop-typing", { from: username, to: activeChat });
  };

  const handleTyping = (e) => {
    setText(e.target.value);

    socket.emit("dm-typing", { from: username, to: activeChat });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit("dm-stop-typing", { from: username, to: activeChat });
    }, 1500);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      handleSend(e);
    }
  };

  if (!activeChat) return null;

  return (
    <div className="dm-overlay">
      <div className="dm-panel">
        {/* Header */}
        <div className="dm-header">
          <div className="dm-header-left">
            <span className="dm-avatar">{activeChat[0]?.toUpperCase()}</span>
            <div className="dm-header-info">
              <span className="dm-username">{activeChat}</span>
              <span className="dm-status">
                <span className="status-dot-sm green" />
                Online
              </span>
            </div>
          </div>
          <button className="dm-close-btn" onClick={() => dispatch(closeDM())} title="Close">
            ✕
          </button>
        </div>

        {/* Messages */}
        <div className="dm-messages">
          {messages.length === 0 && (
            <div className="dm-empty">
              <p>👋 Say hi to <strong>{activeChat}</strong></p>
              <span>This is the beginning of your private conversation.</span>
            </div>
          )}
          {messages.map((msg, i) => {
            const isMine = msg.from === username;
            return (
              <div key={i} className={`dm-message ${isMine ? "mine" : "theirs"}`}>
                {!isMine && <span className="dm-msg-author">{msg.from}</span>}
                <div className="dm-bubble">{msg.text}</div>
                <span className="dm-time">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            );
          })}
          {isTyping && (
            <div className="dm-typing">
              <span className="typing-dots">
                <span /><span /><span />
              </span>
              <span className="typing-text">{activeChat} is typing…</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form className="dm-input-area" onSubmit={handleSend}>
          <input
            type="text"
            className="dm-input"
            placeholder={`Message ${activeChat}…`}
            value={text}
            onChange={handleTyping}
            onKeyDown={handleKeyDown}
            autoFocus
          />
          <button type="submit" className="dm-send-btn" disabled={!text.trim()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default DirectMessage;
