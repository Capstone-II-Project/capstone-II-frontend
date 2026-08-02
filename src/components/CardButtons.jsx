import { useState, useEffect } from "react";
import { Plus, Info } from "lucide-react";
import { useNavigate } from "react-router";

export default function CardButtons({ cardId, type }) {
    const navigate = useNavigate();

    return (
        <div className="flex flex-col justify-center absolute top-9 z-20 -right-28 gap-3 w-40 h-22 bg-neutral-900 rounded-xl py-4 px-1 shadow-xl text-white">
            <button className="flex gap-1.5  hover:bg-gray-500 rounded-md p-1" 
                    onMouseDown={(e) => {
                        e.preventDefault();
                    }}
            >
                <Plus className="h-6 w-6" />
                <span>Add to My List</span>
            </button>

            <button onClick={() => {
                navigate(`${type}/${cardId}`)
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