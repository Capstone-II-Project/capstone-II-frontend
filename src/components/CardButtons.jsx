import { Plus, Info, Check } from "lucide-react";
import { useNavigate } from "react-router";

import { useFavorites } from "../context/FavoritesContext";
import { useAuth } from "../context/AuthContext";

export default function CardButtons({ cardId, type, setIsActiveIndex }) {
    const navigate = useNavigate();

    const { favorites, addFavorite, removeFavorite } = useFavorites();
    const { isLoggedIn } = useAuth();

    const favored = favorites.some((fav) => {
        return fav.movieApiId === cardId && fav.mediaType === type;
    })

    return (
        <div className={`flex flex-col justify-center absolute top-9 z-20 -right-28 gap-3 ${favored ? "w-50 h-25" : "w-40 h-22"} bg-neutral-900 rounded-xl py-4 px-1 shadow-xl text-white`}>

            {
                !favored ? (
                    <button className="flex gap-1.5  hover:bg-gray-500 rounded-md p-1"
                        onMouseDown={(e) => {
                            e.preventDefault();
                        }}
                        onClick={(e) => {
                            if (isLoggedIn) {
                                addFavorite(cardId, type);
                            } else {
                                navigate('/logIn')
                            }
                            setIsActiveIndex(null);
                            e.stopPropagation();
                        }}
                    >
                        <Plus className="h-6 w-6" />
                        <span>Add to My List</span>
                    </button>
                ) : (
                    <button className="flex gap-1.5  hover:bg-gray-500 rounded-md p-1"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            
                        }}
                        onClick={(e) => {
                            removeFavorite(cardId, type);
                            setIsActiveIndex(null);
                            e.stopPropagation();
                        }}
                    >
                        <Check className="h-6 w-6" />
                        <span>Remove From My List</span>
                    </button>
                )
            }

            <button onClick={(e) => {
                navigate(`/${type}/${cardId}`);
                setIsActiveIndex(null);
                e.stopPropagation();
            }}
                onMouseDown={(e) => {
                    e.preventDefault();
                }}
                className="flex gap-1.5 hover:bg-gray-500 rounded-md p-1"
            >
                <Info className="h-6 w-6" />
                <span>More Info</span>
            </button>
        </div>
    )
}