import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { registerUsername } from "../authSlice";
import "./UsernameForm.scss";

const UsernameForm = () => {
  const [username, setUsername] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;

    const result = await dispatch(registerUsername(username.trim()));

    if (registerUsername.fulfilled.match(result)) {
      navigate("/rooms");
    }
  };

  return (
    <div className="login-container">
      {/* Background Video */}
      <video
        className="bg-video"
        autoPlay
        muted
        loop
        playsInline
      >
        {/* Dummy video address - replace with your real video later */}
        <source
          src="src\assets\form.mp4"
          type="video/mp4"
        />
        Your browser does not support the video tag.
      </video>

      {/* Dark overlay so text stays readable */}
      <div className="video-overlay"></div>

      {/* Glass login box */}
      <div className="login-box">
        <h1>Welcome to BinaryConnect</h1>
        <p>Enter a username to get started</p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={loading}
            autoFocus
          />
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={loading}>
            {loading ? "Joining..." : "Join Chat"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UsernameForm;