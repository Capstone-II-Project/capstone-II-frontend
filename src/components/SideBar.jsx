import { NavLink } from "react-router"

export default function SideBar({ open }) {

    const linkClasses = ({ isActive }) =>
        isActive ? "font-bold text-white" : "text-gray-300 hover:text-white transition-colors";

    return (
        // Always mounted; translate-x-0/-translate-x-full slides it on/off screen instead of
        // popping in/out, animated by transition-transform.
        // Gradient matches body's background (index.css) with alpha added, so the page behind
        // bleeds through faintly instead of being fully hidden.
        <div
            className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col gap-y-6 overflow-y-auto overscroll-contain scrollbar-none bg-[linear-gradient(to_bottom,rgba(5,9,11,0.7)_0%,rgba(11,13,19,0.7)_55%,rgba(24,26,30,0.7)_100%)] pl-10 pr-6 pt-36 pb-6 text-2xl shadow-2xl backdrop-blur-sm transition-transform duration-300 ease-in-out ${
                open ? "translate-x-0" : "-translate-x-full"
            }`}
        >
            <NavLink to="/" className={linkClasses}>Home</NavLink>
            <NavLink to="movies" className={linkClasses}>Movies</NavLink>
            <NavLink to="series" className={linkClasses}>Series</NavLink>

            <div className="h-0.5 w-[70%] bg-amber-50"></div>

            <NavLink to="comedy" className={linkClasses}>Comedy</NavLink>
            <NavLink to="crime" className={linkClasses}>Crime</NavLink>
            <NavLink to="drama" className={linkClasses}>Drama</NavLink>
            <NavLink to="fantasy-sci-fi" className={linkClasses}>Fantasy & Sci-Fi</NavLink>
            <NavLink to="documentaries" className={linkClasses}>Documentaries</NavLink>
            <NavLink to="animation" className={linkClasses}>Animation</NavLink>
        </div>
    )
}