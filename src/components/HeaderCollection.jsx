import { useEffect, useState } from "react"
import { Play, Plus, Check} from "lucide-react"
import { useNavigate } from "react-router";

import { useFavorites } from "../context/FavoritesContext";
import { useAuth } from "../context/AuthContext";

export default function HeaderCollection({ movie, isActive }) {
    const moviePoster = `https://image.tmdb.org/t/p/original/${movie.backdrop_path}`;
    const [seasons, setSeasons] = useState(null);

    const navigate = useNavigate();

    const { addFavorite, removeFavorite, favorites } = useFavorites();
    const { isLoggedIn } = useAuth();

    useEffect(() => {
        const key = import.meta.env.VITE_TMDB_KEY;

        if (movie.media_type !== "tv") return;

        const fetchingFun = async () => {
            try {

                const res = await fetch(`https://api.themoviedb.org/3/tv/${movie.id}?api_key=${key}`);
                const data = await res.json();
                setSeasons(data.number_of_seasons);
            } catch {

            }
        }

        fetchingFun();
    }, [movie.id])


    const favored = favorites.some((fav) => {
        return fav.movieApiId === movie.id && fav.mediaType === movie.media_type;
    })

    return (
        // bg-cover scales the image up to fill the whole card (cropping instead of shrinking);
        // bg-center keeps the crop centered; bg-no-repeat stops the browser tiling the image
        // sideways when it isn't wide enough to cover the element on its own.
        <div
            style={{ backgroundImage: `url(${moviePoster})` }}
            className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-700 ${isActive ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        >
            {/* gradient overlay: fades the bottom of the image to black so white text
                sitting on top of it stays readable regardless of how bright the image is */}
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-black via-black/70 to-transparent" />

            {/* text block: positioned relative to the card itself (which is `absolute`,
                so it already acts as the positioning anchor for this) */}
            <div className="absolute bottom-16 left-12 flex max-w-xl flex-col gap-y-3 text-white">
                <h2 className="text-4xl font-bold">
                    {movie.media_type === "movie" ? movie.original_title : movie.original_name}
                </h2>

                {seasons && <span className="text-sm text-gray-300">{seasons} Season{seasons > 1 ? "s" : ""}</span>}

                <p className="text-base text-gray-200">{movie.overview}</p>

                <div className="mt-2 flex gap-x-3">
                    <button type="button" className="flex items-center gap-x-2 rounded bg-white px-5 py-2 font-semibold text-black hover:bg-gray-200 transition-colors">
                        <Play className="h-5 w-5" />
                        Watch Now
                    </button>

                    {
                        !favored ? (
                            
                            <button 
                                type="button" 
                                className="flex items-center gap-x-2 rounded bg-white/20 px-5 py-2 font-semibold text-white hover:bg-white/30 transition-colors"
                                onClick={() => {
                                    if(isLoggedIn) {
                                        addFavorite(movie.id, movie.media_type);
                                    } else {
                                        navigate('/login');
                                    }
                                }}
                            >
                                <Plus className="h-5 w-5" />
                                Add to List
                            </button>
                        
                    ) : (
                            <button 
                                type="button" 
                                className="flex items-center gap-x-2 rounded bg-white/20 px-5 py-2 font-semibold text-white hover:bg-white/30 transition-colors"
                                onClick={() => {
                                    removeFavorite(movie.id, movie.media_type);
                                }}
                            >
                               
                                <Check className="h-5 w-5"/>
                                <span>Remove from the list</span>
                            </button>
                        )
                    }

                </div>
            </div>
        </div>
    )
}