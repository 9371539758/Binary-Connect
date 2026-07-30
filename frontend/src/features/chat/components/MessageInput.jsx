import { useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import socket from "../../../utils/socket.js";
import "./MessageInput.scss"
const MessageInput = () => {
  const [text, setText] = useState("");
  const typingTimeoutRef = useRef(null);
  const dispatch = useDispatch();
  const { currentRoom } = useSelector((state) => state.rooms);
  const { username } = useSelector((state) => state.auth);

  const handleSend = () => {
    if (!text.trim() || !currentRoom) return;

    socket.emit("message", {
      username,
      roomId: currentRoom.id,
      text: text.trim(),
    });

    // stop-typing on send
    socket.emit("stop-typing", { username, roomId: currentRoom.id });
    setText("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e) => {
    setText(e.target.value);

    // emit typing
    socket.emit("typing", { username, roomId: currentRoom?.id });

    // debounce stop-typing
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("stop-typing", { username, roomId: currentRoom?.id });
    }, 1500);
  };

  return (
    <div className="message-input">
      <input
        type="text"
        placeholder="Type a message… (Enter to send)"
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        autoFocus
      />
      <button onClick={handleSend} disabled={!text.trim()}>
        Send
      </button>
    </div>
  );
};

export default MessageInput;
