import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

// A wrapper for <Route> that redirects to the login //
export default function ProtectedRoute({ children }) {
    const { currentUser } = useAuth();
    if (!currentUser) return <Navigate to="/login" replace />;
    return children;
}