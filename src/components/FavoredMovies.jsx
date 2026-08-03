import { EllipsisVertical } from "lucide-react";

import CardButtons from "./CardButtons";

export default function FavoredMovies({ movie, index, setIsActiveIndex, isActiveIndex }) {
    const title = movie.original_title || movie.original_name;
    const releaseYear = (movie.release_date || movie.first_air_date || "").split("-")[0];

    return (
        <div className="w-full">
            <div
                style={{ backgroundImage: `url(https://image.tmdb.org/t/p/w780/${movie.backdrop_path})` }}
                className="relative aspect-video w-full bg-cover bg-center bg-no-repeat border-transparent hover:border-white border-2 rounded-md"
            >
                <button
                    type="button"
                    className="absolute top-2 right-2 rounded-full bg-black/50 p-1 text-white shadow-none hover:shadow-lg hover:shadow-black/60 transition-shadow"
                    onClick={(e) => {
                        setIsActiveIndex(isActiveIndex === index ? null : index);
                        e.stopPropagation();
                    }}

                    onBlur={() => {
                        setIsActiveIndex(isActiveIndex === index && null);
                    }}
                >
                    <EllipsisVertical className="h-5 w-5" />
                </button>

                {
                    (isActiveIndex === index) && <CardButtons cardId={movie.id} type={movie.mediaType} setIsActiveIndex={setIsActiveIndex} />
                }
            </div>

            <h3 className="mt-2 font-bold text-white">{title}</h3>
            <p className="text-sm text-gray-400">{releaseYear}</p>
        </div>
    )
}