import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import "./MessageList.scss"

const MessageList = () => {
  const { messages } = useSelector((state) => state.chat);
  const { username } = useSelector((state) => state.auth);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="message-list">
      {messages.length === 0 && (
        <p className="no-messages">No messages yet. Say hello! 👋</p>
      )}

      {messages.map((msg, index) => (
        <div
          key={index}
          className={`message ${
            msg.username === username ? "message-own" : ""
          } ${msg.username === "System" ? "message-system" : ""}`}
        >
          {msg.username !== "System" && (
            <span className="message-username">{msg.username}</span>
          )}
          <p className="message-text">{msg.text}</p>
          <span className="message-time">
            {new Date(msg.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
      ))}

      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;