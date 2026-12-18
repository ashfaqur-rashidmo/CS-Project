"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, } from "react";
import { apiRequest } from "@/lib/api";
const AuthContext = createContext(null);
// Holds the current user in React state. The actual proof of identity is
// the HttpOnly session cookie, which JavaScript can never read.
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    // Runs once when the app starts: ask the backend who is logged in.
    // This is what keeps the user signed in after a page refresh.
    useEffect(() => {
        let cancelled = false;
        async function loadCurrentUser() {
            try {
                const data = await apiRequest("/api/auth/me");
                if (!cancelled)
                    setUser(data.user);
            }
            catch {
                // 401 means there is no valid session: simply treat as logged out.
                if (!cancelled)
                    setUser(null);
            }
            finally {
                if (!cancelled)
                    setIsLoading(false);
            }
        }
        loadCurrentUser();
        return () => {
            cancelled = true;
        };
    }, []);
    const register = useCallback(async (input) => {
        const data = await apiRequest("/api/auth/register", {
            method: "POST",
            body: JSON.stringify(input),
        });
        setUser(data.user);
    }, []);
    const login = useCallback(async (input) => {
        const data = await apiRequest("/api/auth/login", {
            method: "POST",
            body: JSON.stringify(input),
        });
        setUser(data.user);
    }, []);
    const logout = useCallback(async () => {
        // The backend deletes the session in MongoDB and clears the cookie.
        await apiRequest("/api/auth/logout", {
            method: "POST",
        });
        setUser(null);
    }, []);
    const value = useMemo(() => ({ user, isLoading, register, login, logout }), [user, isLoading, register, login, logout]);
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used inside an AuthProvider");
    }
    return context;
}
