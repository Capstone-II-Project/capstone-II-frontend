import { Outlet } from "react-router";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { useFavorites } from "../context/FavoritesContext";
import { useEffect } from "react";

export default function Rendering() {
    const { message, setMessage } = useFavorites();

    useEffect(() => {
        if (!message) return;

        const timer = setTimeout(() => {
            setMessage("");
        }, 4000)

        return () => clearTimeout(timer);
    }, [message])


    return (
        <>
            <header>
                <Navbar />
            </header>

            <main>
                <Outlet />
            </main>

            <Footer />

            {
                message && (
                    <div className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2 rounded bg-gray-200 px-6 py-3 text-black shadow-xl" >
                        {message}
                    </div>
                )
            }
        </>

    )
}