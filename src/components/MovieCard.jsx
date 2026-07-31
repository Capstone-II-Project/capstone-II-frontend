import { EllipsisVertical } from "lucide-react";

import CardButtons from "./CardButtons";

export default function MovieCard({ movie, index, setIsActiveIndex, isActiveIndex }) {

    return (
        <div
            style={{ backgroundImage: `url(https://image.tmdb.org/t/p/w500/${movie.poster_path})` }}
            className="relative h-90 w-62 shrink-0 bg-cover bg-center bg-no-repeat border-transparent hover:border-white border-2 rounded-md"
        >

            <button
                type="button"
                className="absolute top-2 right-2 rounded-full bg-black/50 p-1 text-white shadow-none hover:shadow-lg hover:shadow-black/60 transition-shadow"
                onClick={() => {
                    
                    setIsActiveIndex(isActiveIndex === index ? null : index)
                }}

                onBlur={() => {
                    setIsActiveIndex(isActiveIndex === index && null)
                }}
            >
                <EllipsisVertical className="h-5 w-5" />
            </button>

            {
                (isActiveIndex === index) && <CardButtons cardId={movie.id} />
            }
        </div>
    )
}