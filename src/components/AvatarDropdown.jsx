import { useAuth } from "../context/AuthContext";
import { LogIn, UserPlus } from "lucide-react";


export default function AvatarDropdown() {
    const { isLoggedIn, authLoading } = useAuth();

    return (
        <div className="abosolute">
            <button>
                <LogIn className="h-6 w-6" />
                <span>Log In</span>
            </button>

            <button>
                <UserPlus className="h-6 w-6" />
                <span>Sign Up</span>
            </button>
        </div>
    )
}