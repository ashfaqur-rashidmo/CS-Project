"use client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "./auth-provider";
// Shared logout action for the sidebar and the user menu.
export function useLogout() {
    const { logout } = useAuth();
    const router = useRouter();
    async function logoutAndRedirect() {
        try {
            await logout();
            toast.success("Logged out");
            router.replace("/login");
        }
        catch {
            toast.error("Could not log out. Please try again.");
        }
    }
    return logoutAndRedirect;
}
