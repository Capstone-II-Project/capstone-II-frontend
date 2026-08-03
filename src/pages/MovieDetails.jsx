import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { Plus, Play, FileArchive, Check } from "lucide-react";

import MovieCard from "../components/MovieCard";
import { useFavorites } from "../context/FavoritesContext";

export default function MovieDetails({ type }) {
    const [mainMovie, setMainMovie] = useState(null);
    const [recommendedMovies, setRecommendedMovies] = useState([]);
    const [errMessage, setErrMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [recommendedLoading, setRecommendedLoading] = useState(false);
    const [isActiveIndex, setIsActiveIndex] = useState(null);

    const RECOMMENDED_COUNT = 30;

    const { id } = useParams();
    const { favorites, addFavorite, removeFavorite } = useFavorites();

    useEffect(() => {
        const mainMovieFetcher = async () => {
            const key = import.meta.env.VITE_TMDB_KEY;
            const url = `https://api.themoviedb.org/3/movie/popular?api_key=${key}`;

            setLoading(true);
            setErrMessage("");

            try {
                const response = await fetch(`https://api.themoviedb.org/3/${type}/${id}?api_key=${key}`);

                if (!response.ok) {
                    const errData = await response.json().catch(() => null);

                    setErrMessage(
                        errData?.status_message || `Could not retrieve ${type === "tv" ? "tv show" : "movie"} details`
                    )

                    return;
                }

                const data = await response.json();
                setMainMovie(data);

            } catch (err) {
                setErrMessage(err.message);
            } finally {
                setLoading(false);
            }
        }

        mainMovieFetcher();

    }, [id, type])


    useEffect(() => {
        if (!mainMovie) return;

        const genres = mainMovie.genres;

        let genreString = "";

        for (let i = 0; i < genres.length; i++) {
            genreString += genres[i].id;

            genreString += i !== genres.length - 1 ? '|' : '&';
        }

        const randomPage1 = Math.floor(Math.random() * 5) + 1;
        let randomPage2 = Math.floor(Math.random() * 5) + 1;

        while (randomPage2 === randomPage1) {
            randomPage2 = Math.floor(Math.random() * 5) + 1;
        }

        const wholePathString = `with_genres=${genreString}sort_by=popularity.desc`

        const recommendedMovieFetcher = async () => {
            const key = import.meta.env.VITE_TMDB_KEY;
            const url = `https://api.themoviedb.org/3/movie/popular?`;

            setRecommendedLoading(true);
            setErrMessage("");

            try {
                const [response1, response2] = await Promise.all([
                    fetch(`https://api.themoviedb.org/3/discover/${type}?${wholePathString}&api_key=${key}&page=${randomPage1}`),
                    fetch(`https://api.themoviedb.org/3/discover/${type}?${wholePathString}&api_key=${key}&page=${randomPage2}`)
                ])


                if (!response1.ok || !response2.ok) {
                    const occuredError = !response1.ok ? response1 : response2;

                    const errData = await occuredError.json().catch(() => null);

                    setErrMessage(
                        errData?.status_message || `Could not retrieve the data. Status: ${occuredError.status}`
                    )

                    return;
                }

                const [data1, data2] = await Promise.all([
                    response1.json(),
                    response2.json()
                ]);

                const combined = [...data1.results, ...data2.results].slice(0, 30);

                if (combined.length < RECOMMENDED_COUNT) {

                    const difference = RECOMMENDED_COUNT - combined.length;
                    const idArray = [];

                    for (let i = 0; i < combined.length; i++) {
                        idArray.push(combined[i].id);
                    }

                    try {

                        if (type === "movie") {
                            const [response1, response2] = await Promise.all([
                                fetch(`https://api.themoviedb.org/3/movie/popular?api_key=${key}&page=${randomPage1}`),
                                fetch(`https://api.themoviedb.org/3/movie/popular?api_key=${key}&page=${randomPage2}`)
                            ]);

                        } else {

                            const [response1, response2] = await Promise.all([
                                fetch(`https://api.themoviedb.org/3/tv/on_the_air?api_key=${key}&page=${randomPage1}`),
                                fetch(`https://api.themoviedb.org/3/tv/on_the_air?api_key=${key}&page=${randomPage2}`)
                            ]);
                        }


                        if (!response1.ok || !response2.ok) {
                            const occuredError = !response1.ok ? response1 : response2;

                            const errData = await occuredError.json().catch(() => null);

                            setErrMessage(
                                errData?.status_message || `Could not retrieve the data. Status: ${occuredError.status}`
                            )

                            return;
                        }


                        const [data1, data2] = await Promise.all([
                            response1.json(),
                            response2.json()
                        ]);

                        let index = 0;
                        const newCollection = [...data1.results, ...data2.results];

                        while (combined.length !== RECOMMENDED_COUNT && index < newCollection.length) {

                            if (!idArray.includes(newCollection[index].id) && mainMovie.id !== newCollection[index].id) {
                                combined.push(newCollection[index]);
                            }

                            index++;
                        }

                    } catch (err) {
                        setErrMessage(err.message);

                    } finally {
                        setRecommendedLoading(false);
                    }

                }

                const modified = combined.map((singlMovie) => {
                    return {
                        ...singlMovie,
                        media_type: type
                    }
                })

                setRecommendedMovies(modified);

            } catch (err) {
                setErrMessage(err.message)

            } finally {
                setRecommendedLoading(false);
            }
        }

        recommendedMovieFetcher();
    }, [mainMovie, type])


    if (loading) return <p>Retrieving the information...</p>
    if (errMessage) return <p>${errMessage}</p>
    if (!mainMovie) return null;

    const productionCompanies = mainMovie.production_companies;
    const genres = mainMovie.genres;

    let releaseYear = "";

    let runtimeHours = null;
    let runtimeMinutes = null;
    let durationString = "";

    if (type === "movie") {
        releaseYear = mainMovie.release_date.split("-")[0];

        runtimeHours = Math.floor(mainMovie.runtime / 60);
        runtimeMinutes = mainMovie.runtime % 60;

        durationString = `${runtimeHours}h ${runtimeMinutes}m`;
    }


    const favored = favorites.some((fav) => {
        return fav.movieApiId === mainMovie.id && fav.mediaType === type;
    })

    return (
        <div>
            {
                type === "movie" ? (
                    <div className="relative h-screen w-full bg-cover bg-center bg-no-repeat"
                        style={{ backgroundImage: `url(https://image.tmdb.org/t/p/original/${mainMovie.backdrop_path})` }}>

                        {/* Same readability gradient used on the hero carousel cards */}
                        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-black via-black/70 to-transparent" />

                        <div className="absolute bottom-16 left-12 flex max-w-2xl flex-col gap-y-4 text-white">
                            <h1 className="text-5xl font-extrabold uppercase tracking-tight sm:text-6xl">
                                {mainMovie.original_title}
                            </h1>

                            <div className="flex items-center gap-x-3 text-sm text-gray-300">
                                <span>{durationString}</span>
                                <span>{releaseYear}</span>
                                <span>{mainMovie.status}</span>
                                <span>⭐{mainMovie.vote_average.toFixed(1)}</span>
                                {productionCompanies[0]?.logo_path && (
                                    <img
                                        src={`https://image.tmdb.org/t/p/w92/${productionCompanies[0].logo_path}`}
                                        alt={productionCompanies[0].name}
                                        className="h-6 w-auto"
                                    />
                                )}
                            </div>

                            <div className="mt-2 flex gap-x-3">
                                <button
                                    type="button"
                                    className="flex items-center gap-x-2 rounded bg-white px-6 py-3 font-bold text-black hover:bg-gray-200 transition-colors"
                                >
                                    <Play className="h-5 w-5" />
                                    Watch Now
                                </button>

                                {
                                    !favored ? (

                                        <button
                                            type="button"
                                            className="flex items-center gap-x-2 rounded bg-white/20 px-6 py-3 font-bold text-white hover:bg-white/30 transition-colors"
                                            onClick={() => {
                                                addFavorite(mainMovie.id, type)
                                            }}
                                        >
                                            <Plus className="h-5 w-5" />
                                            My List
                                        </button>

                                    ) : (
                                        <button
                                            type="button"
                                            className="flex items-center gap-x-2 rounded bg-white/20 px-6 py-3 font-bold text-white hover:bg-white/30 transition-colors"
                                            onClick={() => {
                                                removeFavorite(mainMovie.id, type)
                                            }}
                                        >
                                            <Check className="h-5 w-5" />
                                            <span>Remove from the List</span>
                                        </button>
                                    )
                                }
                            </div>

                            <p className="text-gray-300">{mainMovie.overview}</p>

                            <div className="flex gap-x-4 text-sm text-gray-400">
                                {
                                    genres.map((genre) => {
                                        return <span key={genre.id}>{genre.name}</span>
                                    })
                                }
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="relative h-screen w-full bg-cover bg-center bg-no-repeat"
                        style={{ backgroundImage: `url(https://image.tmdb.org/t/p/original/${mainMovie.backdrop_path})` }}>

                        {/* Same readability gradient used on the hero carousel cards */}
                        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-black via-black/70 to-transparent" />

                        <div className="absolute bottom-16 left-12 flex max-w-2xl flex-col gap-y-4 text-white">
                            <h1 className="text-5xl font-extrabold uppercase tracking-tight sm:text-6xl">
                                {mainMovie.original_name}
                            </h1>

                            <div className="flex items-center gap-x-3 text-sm text-gray-300">
                                <span>{`${mainMovie.number_of_seasons} seasons`}</span>
                                <span>{mainMovie.last_air_date}</span>
                                <span>{mainMovie.status}</span>
                                <span>⭐{mainMovie.vote_average.toFixed(1)}</span>
                                {productionCompanies[0]?.logo_path && (
                                    <img
                                        src={`https://image.tmdb.org/t/p/w92/${productionCompanies[0].logo_path}`}
                                        alt={productionCompanies[0].name}
                                        className="h-6 w-auto"
                                    />
                                )}
                            </div>

                            <div className="mt-2 flex gap-x-3">
                                <button
                                    type="button"
                                    className="flex items-center gap-x-2 rounded bg-white px-6 py-3 font-bold text-black hover:bg-gray-200 transition-colors"
                                >
                                    <Play className="h-5 w-5" />
                                    Watch Now
                                </button>

                                {
                                    !favored ? (

                                        <button
                                            type="button"
                                            className="flex items-center gap-x-2 rounded bg-white/20 px-6 py-3 font-bold text-white hover:bg-white/30 transition-colors"
                                            onClick={() => {
                                                addFavorite(mainMovie.id, type)
                                            }}
                                        >
                                            <Plus className="h-5 w-5" />
                                            My List
                                        </button>

                                    ) : (
                                        <button
                                            type="button"
                                            className="flex items-center gap-x-2 rounded bg-white/20 px-6 py-3 font-bold text-white hover:bg-white/30 transition-colors"
                                            onClick={() => {
                                                removeFavorite(mainMovie.id, type)
                                            }}
                                        >
                                            <Check className="h-5 w-5" />
                                            <span>Remove from the List</span>
                                        </button>
                                    )
                                }
                            </div>

                            <p className="text-gray-300">{mainMovie.overview}</p>

                            <div className="flex gap-x-4 text-sm text-gray-400">
                                {
                                    genres.map((genre) => {
                                        return <span key={genre.id}>{genre.name}</span>
                                    })
                                }
                            </div>
                        </div>

                    </div>
                )
            }

            <div className="px-12 py-8 text-white">
                <h2 className="border-b border-white/20 pb-3 text-xl font-bold">You May Also Like</h2>
            </div>

            <div className="grid grid-cols-6 gap-x-4 gap-y-6 px-12 pb-12">
                {
                    recommendedMovies.map((movie, index) => {
                        return (
                            <MovieCard
                                key={`${movie.media_type}-${movie.id}`}
                                movie={movie}
                                index={index}
                                setIsActiveIndex={setIsActiveIndex}
                                isActiveIndex={isActiveIndex}
                                className="aspect-2/3 w-full"
                            />
                        )
                    })
                }
            </div>
        </div>
    )
}