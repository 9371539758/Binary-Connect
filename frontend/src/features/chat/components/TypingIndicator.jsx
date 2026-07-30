import { useSelector } from "react-redux";

const TypingIndicator = () => {
  const { typingUsers } = useSelector((state) => state.chat);

  if (typingUsers.length === 0) return null;

  const label =
    typingUsers.length === 1
      ? `${typingUsers[0]} is typing…`
      : typingUsers.length === 2
      ? `${typingUsers[0]} and ${typingUsers[1]} are typing…`
      : `${typingUsers[0]} and ${typingUsers.length - 1} others are typing…`;

  return (
    <div className="typing-indicator">
      <span className="typing-dots">
        <span /><span /><span />
      </span>
      <p>{label}</p>
    </div>
  );
};

export default TypingIndicator;
