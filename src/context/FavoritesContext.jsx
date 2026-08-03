import { useContext, createContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

const FavoritesContext = createContext();

export default function FavoritesProvider({ children }) {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const { isLoggedIn } = useAuth();

    useEffect(() => {
        if (!isLoggedIn) return;

        const token = localStorage.getItem("token");
        setLoading(true);

        const favoritesFetcher = async () => {
            try {

                const response = await fetch(`${import.meta.env.VITE_API_URL}/favorites`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!response.ok) {
                    const errData = await response.json().catch(() => null);

                    console.error(errData?.message || "Could not retrieve favorites");
                    setFavorites([]);
                    return;
                }

                const data = await response.json();

                setFavorites(data.favorite);

            } catch (error) {
                console.error(error);

            } finally {
                setLoading(false);
            }
        }

        favoritesFetcher();

    }, [isLoggedIn])


    const addFavorite = async (id, type) => {
        if (!isLoggedIn) return;

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/favorites`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({
                    movieApiId: id,
                    mediaType: type
                })
            })

            if (!response.ok) {
                setMessage("Item was not added to the list");
                return;
            }

            const data = await response.json();

            setMessage(data.message);

            setFavorites([...favorites, data.favorite]);

        } catch (err) {
            console.error(err)
        }
    }


    const removeFavorite = async (id, type) => {
        if (!isLoggedIn) return;

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/favorites/${type}/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            })

            if(!response.ok) {
                setMessage("Could not remove from the list");
                return;
            }

            const data = await response.json();

            setMessage(data.message);

            const filtered = favorites.filter(({ movieApiId, mediaType }) => {
                return !(type === mediaType && movieApiId === id);
            })

            setFavorites(filtered);

        } catch (err) {

            console.error(err)
        }
    }

    return (
        <FavoritesContext.Provider
            value={{
                favorites,
                loading,
                message,
                setMessage,
                addFavorite,
                removeFavorite
            }}
        >
            {children}
        </FavoritesContext.Provider>
    )
}


export function useFavorites() {
    const myFvorites = useContext(FavoritesContext);

    if (!myFvorites) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return myFvorites;
}