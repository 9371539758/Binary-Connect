import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import UsernameForm from "../features/auth/components/UsernameForm.jsx";
import RoomList from "../features/rooms/components/RoomList.jsx";
import Chat from "../features/chat/components/Chat.jsx";

const ProtectedRoute = ({ children }) => {
  const { username } = useSelector((state) => state.auth);
  return username ? children : <Navigate to="/" replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<UsernameForm />} />
      <Route path="/rooms" element={<ProtectedRoute><RoomList /></ProtectedRoute>} />
      <Route path="/chat/:roomId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
      {/* Catch-all: redirect unknown URLs back to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;