import { LogIn, UserPlus, ArrowUp, Users, Bell, LogOut } from "lucide-react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function AvatarDropdown({ open, onClose }) {
    const { isLoggedIn, authLoading, user, logout } = useAuth();

    const navigate = useNavigate();

    // avatarUrl comes back as a path relative to the backend's static folder
    // (e.g. "/avatars/x.jpg"), not the frontend - VITE_API_URL points at
    // .../api, so strip that off to get the backend's actual origin.
    const backendOrigin = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

    // While the initial /auth/me check is still in flight, we don't yet know if
    // this person is logged in or not - isLoggedIn is just false-by-default at
    // this point, not a confirmed answer. Rendering nothing here avoids flashing
    // the logged-out (Log In/Sign Up) view for a moment before snapping over to
    // the real logged-in menu once the check resolves.
    if (authLoading) return null;

    return (
        <>
            {
                !isLoggedIn ? (
                    <div
                        className={`absolute z-20 right-0 -top-6 w-70 rounded-xl shadow-2xl text-2xl text-white overflow-hidden transition-all duration-300 ease-in-out flex flex-col ${open ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-4 pointer-events-none"
                            }`}
                    >

                        <div className="flex h-16 items-center justify-between gap-8 bg-black px-3">
                            <div className="relative h-8 w-8 rounded-full overflow-hidden border-2 border-white/70 shadow-cyan-950 shadow-xl bg-amber-400">
                                <div className="absolute top-1 left-[50%] h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-white/90"></div>
                                <div className="absolute bottom-0 left-[50%] h-4 w-6 -translate-x-1/2 rounded-t-full bg-white/90"></div>
                            </div>

                            <button
                                type="button"
                                className="hover:bg-gray-500 rounded-md p-1"
                                onClick={onClose}
                            >
                                <ArrowUp className="h-6 w-6" />
                            </button>
                        </div>

                        <div className="absolute top-16 left-1/2 h-0.5 w-[85%] -translate-x-1/2 bg-amber-50"></div>

                        {/* Bottom section: menu options, a shade lighter than the top */}
                        <div className="flex flex-col gap-y-6 bg-neutral-900 px-3 py-4">
                            <button
                                className="flex items-center gap-1.5 hover:bg-gray-500 rounded-md p-1"
                                onClick={() => {
                                    navigate('/login')
                                }}
                            >
                                <LogIn className="h-6 w-6" />
                                <span>Log In</span>
                            </button>

                            <button
                                className="flex items-center gap-1.5 hover:bg-gray-500 rounded-md p-1"
                                onClick={() => {
                                    navigate('/signup')
                                }}
                            >
                                <UserPlus className="h-6 w-6" />
                                <span>Sign Up</span>
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className={`absolute z-20 right-0 -top-6 w-70 rounded-xl shadow-2xl text-2xl text-white overflow-hidden transition-all duration-300 ease-in-out flex flex-col ${open ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-4 pointer-events-none"
                        }`}>

                        <div className="flex h-16 items-center justify-between gap-8 bg-black px-3">
                            <div className="relative h-8 w-8 rounded-full overflow-hidden border-2 border-white/70 shadow-cyan-950 shadow-xl">
                                {user.avatarUrl && (
                                    <img
                                        src={`${backendOrigin}${user.avatarUrl}`}
                                        alt={user.username}
                                        className="h-full w-full object-cover"
                                    />
                                )}
                            </div>

                            <span>{user.username}</span>

                            <button
                                type="button"
                                className="hover:bg-gray-500 rounded-md p-1"
                                onClick={onClose}
                            >
                                <ArrowUp className="h-6 w-6" />
                            </button>
                        </div>

                        {/* Bottom section: menu options, a shade lighter than the top */}
                        <div className="flex flex-col gap-y-6 bg-neutral-900 px-3 py-4">
                            <button className="flex items-center gap-1.5 hover:bg-gray-500 rounded-md p-1">
                                <Bell className="h-6 w-6" />
                                <span>Notifications</span>
                            </button>

                            <button className="flex items-center gap-1.5 hover:bg-gray-500 rounded-md p-1">
                                <Users className="h-6 w-6" />
                                <span>My Groups</span>
                            </button>

                            <button 
                                className="flex items-center gap-1.5 hover:bg-gray-500 rounded-md p-1"
                                onClick={() => {
                                    logout();
                                    navigate('/');
                                }}
                            >
                                <LogOut className="h-6 w-6" />
                                <span>Log Out</span>
                            </button>
                        </div>

                    </div>
                )
            }
        </>
    )
}