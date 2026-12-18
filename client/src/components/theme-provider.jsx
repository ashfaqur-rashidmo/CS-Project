"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore, } from "react";
const STORAGE_KEY = "theme";
const THEME_CHANGE_EVENT = "themechange";
const DARK_QUERY = "(prefers-color-scheme: dark)";
const ThemeContext = createContext(null);
// --- Small "external stores" read with useSyncExternalStore -------------
// This avoids hydration mismatches: the server snapshot is used first,
// then React re-reads the real browser value after hydration.
function subscribeToTheme(callback) {
    const media = window.matchMedia(DARK_QUERY);
    window.addEventListener("storage", callback);
    window.addEventListener(THEME_CHANGE_EVENT, callback);
    media.addEventListener("change", callback);
    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(THEME_CHANGE_EVENT, callback);
        media.removeEventListener("change", callback);
    };
}
function getStoredTheme() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved === "light" || saved === "dark" || saved === "system"
            ? saved
            : "system";
    }
    catch {
        return "system";
    }
}
function getServerTheme() {
    return "system";
}
function subscribeToSystemTheme(callback) {
    const media = window.matchMedia(DARK_QUERY);
    media.addEventListener("change", callback);
    return () => media.removeEventListener("change", callback);
}
function getSystemTheme() {
    return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}
function getServerSystemTheme() {
    return "light";
}
function applyTheme(resolved) {
    document.documentElement.classList.toggle("dark", resolved === "dark");
    document.documentElement.style.colorScheme = resolved;
}
/** Keeps the `.dark` class on <html> in sync and exposes the current theme. */
export function ThemeProvider({ children }) {
    const theme = useSyncExternalStore(subscribeToTheme, getStoredTheme, getServerTheme);
    const systemTheme = useSyncExternalStore(subscribeToSystemTheme, getSystemTheme, getServerSystemTheme);
    const resolvedTheme = theme === "system" ? systemTheme : theme;
    useEffect(() => {
        applyTheme(resolvedTheme);
    }, [resolvedTheme]);
    const setTheme = useCallback((next) => {
        try {
            localStorage.setItem(STORAGE_KEY, next);
        }
        catch {
            // Storage can be disabled; the theme still applies for this page.
        }
        window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
    }, []);
    const value = useMemo(() => ({ theme, resolvedTheme, setTheme }), [theme, resolvedTheme, setTheme]);
    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error("useTheme must be used inside a ThemeProvider");
    }
    return context;
}
