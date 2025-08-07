import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProtectedRoute from "./ProtectedRoute";
import ChatPage from "./pages/ChatPage";
import EmbedPage from "./pages/EmbedPage"; // <-- ✅ Import the new component

export default function App() {
  const token = localStorage.getItem("token");

  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<LoginPage />} />

        {/* Protected routes */}
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <ChatPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/embed"
          element={
            <ProtectedRoute>
              <EmbedPage /> {/* ✅ New route */}
            </ProtectedRoute>
          }
        />

        {/* Fallback: redirect unknown paths */}
        <Route
          path="*"
          element={<Navigate to={token ? "/chat" : "/"} replace />}
        />
      </Routes>
    </Router>
  );
}
