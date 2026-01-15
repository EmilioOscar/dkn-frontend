import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

// Context to manage authentication state // and provide login/logout functions
const AuthContext = createContext(null);
const STORAGE_KEY = "dkn_current_user";

// Provider component to wrap the app and provide auth state // functions
export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);

    // Load user from localStorage on initial render //
    useEffect(() => {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            try {
                setCurrentUser(JSON.parse(raw));
            } catch {
                localStorage.removeItem(STORAGE_KEY);
            }
        }
    }, []);
    // Memoise the context value to optimise performance //
    const value = useMemo(() => {
        return {
            currentUser,
            login: (user) => {
                setCurrentUser(user);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
            },
            logout: () => {
                setCurrentUser(null);
                localStorage.removeItem(STORAGE_KEY);
            },
        };
    }, [currentUser]);
    // Provide the auth context to child components //
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
// Custom hook to access auth context //
export function useAuth() {
    return useContext(AuthContext);
}
