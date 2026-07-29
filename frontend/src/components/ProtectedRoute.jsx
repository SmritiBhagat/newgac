import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink text-zinc-500 font-mono text-sm">
        LOADING…
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
