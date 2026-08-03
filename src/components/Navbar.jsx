import { useState, useEffect } from "react";
import { Menu, Search, Bookmark, X } from "lucide-react";
import { NavLink, useNavigate } from "react-router";

import { useAuth } from "../context/AuthContext";

import hboLogo from "../assets/Hbo_logo.png";
import SideBar from "./SideBar";
import AvatarDropdown from "./AvatarDropdown";

export default function Navbar() {
    const [flipped, setFlipped] = useState(false);
    const [haScrolled, setHasScrolled] = useState(false);
    const [drowpDownOpen, setDropDownOpen] = useState(false);

    const { user, isLoggedIn, authLoading } = useAuth();
    const navigate = useNavigate();

    // avatarUrl comes back as a path relative to the backend's static folder
    // (e.g. "/avatars/x.jpg"), not the frontend - VITE_API_URL points at
    // .../api, so strip that off to get the backend's actual origin.
    const backendOrigin = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");


    const navLinkClass = ({ isActive }) => {
        return isActive
            ? "text-white transition-colors"
            : "text-gray-400 hover:text-white transition-colors";
    };

    const flippingHandler = () => {
        setFlipped((prevFlipped) => !prevFlipped);
    }


    useEffect(() => {
        const scrollHandler = () => {
            setHasScrolled(window.scrollY > 500);
        }

        // scrollHandler()
        window.addEventListener("scroll", scrollHandler);

    }, []);


    return (
        <>
            <nav className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${haScrolled ? "bg-black/65 backdrop-blur-sm" : "bg-transparent"}`}>
                <div className="flex justify-between items-center px-4 -py-4">
                    <div className="flex items-center gap-x-0 ml-10">
                        {/* z-60 keeps the button above SideBar's z-50 overlay; the logo has no
                            elevated z-index, so the sidebar dims it when open */}
                        <button type="button" onClick={flippingHandler} className="relative z-50 -mt-3">
                            {
                                !flipped ? <Menu className="h-8 w-8" /> : <X className="h-8 w-8" />
                            }
                        </button>
                        <NavLink to="/">
                            <img src={hboLogo} alt="Hbo Mini Logo" className={`h-28 w-auto -ml-4 transition-opacity duration-300 ${flipped ? "opacity-5" : "opacity-100"}`} />
                        </NavLink>
                    </div>

                    <div className="flex items-center gap-4 mr-15">
                        <button
                            type="button"
                            onClick={() => navigate('/search')}
                            className="-mt-2 text-gray-400 hover:text-white transition-colors"
                        >
                            <Search className="h-8 w-8" />
                        </button>

                        <NavLink to="/mystuff" className={navLinkClass}>
                            {({ isActive }) => (
                                <button type="button" className="-mt-2">
                                    <Bookmark className="h-8 w-8" fill={isActive ? "currentColor" : "none"} />
                                </button>
                            )}
                        </NavLink>


                        <div
                            className="relative"
                            onMouseEnter={() => setDropDownOpen(true)}
                            onMouseLeave={() => setDropDownOpen(false)}
                        >
                            <div className={`relative h-8 w-8 rounded-full overflow-hidden border-2 border-white/70 shadow-cyan-950 shadow-xl -mt-2 ${isLoggedIn && user?.avatarUrl ? "" : "bg-amber-400"
                                }`}>
                                {
                                    isLoggedIn && user?.avatarUrl ? (
                                        <img
                                            src={`${backendOrigin}${user.avatarUrl}`}
                                            alt={user.username}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <>
                                            <div className="absolute top-1 left-[50%] h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-white/90"></div>
                                            <div className="absolute bottom-0 left-[50%] h-4 w-6 -translate-x-1/2 rounded-t-full bg-white/90"></div>
                                        </>
                                    )
                                }
                            </div>

                            <AvatarDropdown open={drowpDownOpen} onClose={() => setDropDownOpen(false)} />
                        </div>

                    </div>
                </div>
            </nav>

            <SideBar open={flipped} />
        </>
    )
}