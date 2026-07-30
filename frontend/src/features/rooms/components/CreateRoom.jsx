import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { createRoom, setCurrentRoom } from "../roomSlice.js";
import socket from "../../../utils/socket.js";
import "./CreateRoom.scss"
const CreateRoom = () => {
  const [roomName, setRoomName] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { username } = useSelector((state) => state.auth);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!roomName.trim()) return;

    const result = await dispatch(createRoom(roomName.trim()));

    if (createRoom.fulfilled.match(result)) {
      const room = result.payload;
      dispatch(setCurrentRoom(room));
      // user-connected is already emitted by socket.js on connect
      socket.emit("join-room", { username, roomId: room.id });
      setRoomName("");
      setIsOpen(false);
      navigate(`/chat/${room.id}`);
    }
  };

  return (
    <div className="create-room">
      <button onClick={() => setIsOpen(!isOpen)} className="create-room-btn">
        {isOpen ? "Cancel" : "+ Create Room"}
      </button>

      {isOpen && (
        <form onSubmit={handleCreate} className="create-room-form">
          <input
            type="text"
            placeholder="Enter room name"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            autoFocus
          />
          <button type="submit">Create</button>
        </form>
      )}
    </div>
  );
};

export default CreateRoom;