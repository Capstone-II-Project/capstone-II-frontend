import { useState, useEffect } from "react";
import { X } from "lucide-react";

export default function AvatarDiv({ chosen, setChosen, setAvatarOpen }) {
    const [avatars, setAvatars] = useState([]);
    const [errMessage, setErrMessage] = useState("");
    const [loading, setLoading] = useState(false);
    
    // imageUrl comes back as a path relative to the backend's static folder
    // (e.g. "/avatars/x.jpg"), not the frontend - VITE_API_URL points at
    // .../api, so strip that off to get the backend's actual origin.
    const backendOrigin = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

    useEffect(() => {
        const avatarFetcher = async () => {
            setLoading(true);
            setErrMessage("");

            try {
                const response = await fetch(`${import.meta.env.VITE_API_URL}/avatars`);

                if(!response.ok) {
                    const errData = await response.json().catch(() => null);

                    setErrMessage(
                        errData?.message || `Could not fetch the avatars. Status:${response.status}`
                    )

                    return;
                }

                const data = await response.json();
                setAvatars(data.avatars);

            } catch(err) {
                setErrMessage(err.message);
            
            } finally {
                setLoading(false);
            }
        }

        avatarFetcher();
    }, []);

    if(loading) return <p>loading...</p>
    if(errMessage) return <p>{errMessage}</p>

    return (
        <div className="relative grid grid-cols-6 gap-4 rounded-md bg-gray-800 p-4 pt-10">
            <button
                type="button"
                onClick={() => setAvatarOpen(false)}
                className="absolute right-2 top-2 rounded-full p-1 text-gray-300 transition-colors hover:bg-gray-700 hover:text-white"
            >
                <X className="h-5 w-5" />
            </button>

            {
                avatars.map((avatar) => {
                    return (
                        <button
                            type="button"
                            key={avatar.id}
                            onClick={() => setChosen(avatar.id)}
                            className={`aspect-square overflow-hidden rounded-full border-2 ${chosen === avatar.id ? "border-white" : "border-transparent"
                                }`}
                        >
                            <img
                                src={`${backendOrigin}${avatar.imageUrl}`}
                                alt={`Avatar ${avatar.id}`}
                                className="h-full w-full object-cover"
                            />
                        </button>
                    )
                })
            }
        </div>
    )
}