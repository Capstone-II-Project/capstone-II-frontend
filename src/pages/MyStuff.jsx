import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";

import MovieCard from "../components/MovieCard";
import FavoredMovies from "../components/FavoredMovies";

export default function MyStuff() {
    const [listedMovies, setListedMovies] = useState([]);
    const [errMessageList, setErrMessageList] = useState("");
    const [loadingList, setLoadingList] = useState(false);
    const [favoredMovies, setFavoredMovies] = useState([]);
    const [isActiveIndex, setIsActiveIndex] = useState(null);
    const [recommendedActiveIndex, setRecommendedActiveIndex] = useState(null);

    const { isLoggedIn, authLoading } = useAuth();
    const { favorites, loading } = useFavorites();


    useEffect(() => {
        if (favorites.length === 0) {
            setFavoredMovies([]);
            return;
        }

        const key = import.meta.env.VITE_TMDB_KEY;

        const getMovies = async () => {
            try {

                const responses = await Promise.all(
                    favorites.map((favorite) => {
                        return fetch(`https://api.themoviedb.org/3/${favorite.mediaType}/${favorite.movieApiId}?api_key=${key}`);
                    })
                )

                const movies = await Promise.all(responses.map((res) => res.json()));

                const withType = movies.map((movie, index) => {
                    return {
                        ...movie,
                        mediaType: favorites[index].mediaType
                    }
                })

                setFavoredMovies(withType);


                //        const movies = await Promise.all(
                //            favorites.map((favorite) =>
                //                fetch(`https://api.themoviedb.org/3/${favorite.mediaType}/${favorite.movieApiId}?api_key=${key}`)
                //                    .then((res) => (res.ok ? res.json() : null))
                //            )
                //       );

                //       const validMovies = movies.filter((movie) => movie !== null);
                //        setFavoredMovies(validMovies);


            } catch (err) {
                setErrMessageList(err.message);

            } finally {
                setLoadingList(false);
            }
        }

        getMovies();
    }, [isLoggedIn, favorites])


    useEffect(() => {
        if (favoredMovies.length === 0) return;

        const DESIRED_NUMBER = 30;

        const genreArr = [];

        favoredMovies.forEach((singlMovie) => {

            for (let i = 0; i < singlMovie.genres.length; i++) {
                if (!genreArr.some((genre) => genre.id === singlMovie.genres[i].id)) {
                    genreArr.push(singlMovie.genres[i]);
                }
            }
        })

        let genreStr = "";

        for (let i = 0; i < genreArr.length; i++) {
            genreStr += genreArr[i].id;

            genreStr += i !== genreArr.length - 1 ? '|' : '&'
        }

        const wholePathString = `with_genres=${genreStr}sort_by=popularity.desc`;


        const randomPage1 = Math.floor(Math.random() * 5) + 1;
        let randomPage2 = Math.floor(Math.random() * 5) + 1;

        while (randomPage2 === randomPage1) {
            randomPage2 = Math.floor(Math.random() * 5) + 1;
        }

        const recommendedMovies = async () => {
            const key = import.meta.env.VITE_TMDB_KEY;

            setLoadingList(true);
            setErrMessageList("");

            try {
                const [response1, response2] = await Promise.all([
                    fetch(`https://api.themoviedb.org/3/discover/movie?${wholePathString}&api_key=${key}&page=${randomPage1}`),
                    fetch(`https://api.themoviedb.org/3/discover/tv?${wholePathString}&api_key=${key}&page=${randomPage2}`)
                ])


                if (!response1.ok || !response2.ok) {
                    const occuredError = !response1.ok ? response1 : response2;

                    const errData = await occuredError.json().catch(() => null);

                    setErrMessageList(
                        errData?.status_message || `Could not retrieve the data. Status: ${occuredError.status}`
                    )

                    return;
                }

                const [data1, data2] = await Promise.all([
                    response1.json(),
                    response2.json()
                ])

                const taggedMovies = data1.results.map((movie) => {
                    return { ...movie, media_type: "movie" }
                })

                const taggedShows = data2.results.map((movie) => {
                    return { ...movie, media_type: "tv" }
                })

                const merged = [...taggedMovies, ...taggedShows];

                const filtered = merged.filter((movie) => {
                    return !favorites.some((fav) => {
                        return fav.movieApiId === movie.id && movie.media_type === fav.mediaType
                    })
                })


                const combination = [];

                let i = 0;

                while (i < filtered.length) {

                    const randomIndex = Math.floor(Math.random() * filtered.length);
                    const pickedElement = filtered[randomIndex];

                    combination.push(pickedElement);

                    filtered.splice(randomIndex, 1);
                }

                setListedMovies(combination.slice(0, DESIRED_NUMBER));

            } catch (err) {
                setErrMessageList(err.message);

            } finally {
                setLoadingList(false)
            }
        }

        recommendedMovies();
    }, [favoredMovies])

    if (authLoading) return null;

    if (!isLoggedIn) {
        return (
            <div className="flex min-h-screen items-center justify-center px-12 text-white">
                <p className="text-2xl font-bold">Log in to see your favorites</p>
            </div>
        )
    }

    return (
        <div className="px-12 pt-24 text-white">
            <h1 className="text-3xl font-bold">My Stuff</h1>
            <div className="mt-4 border-b border-white/20 w-[90%]" />

            {
                favoredMovies.length === 0 ? (
                    <div className="mt-24 flex flex-col items-center text-center">
                        <h2 className="text-2xl font-bold">No Saved Titles Yet</h2>
                        <p className="mt-2 text-gray-400">Select the three dots to add movies, shows and more to My List.</p>
                    </div>
                ) : (
                    <div className="mt-8 grid grid-cols-4 gap-x-4 gap-y-6">
                        {
                            favoredMovies.map((movie, index) => {
                                return <FavoredMovies
                                    key={`${movie.mediaType}-${movie.id}`}
                                    movie={movie}
                                    index={index}
                                    setIsActiveIndex={setIsActiveIndex}
                                    isActiveIndex={isActiveIndex}
                                />
                            })
                        }
                    </div>
                )
            }


            {
                listedMovies.length > 0 && (
                    <>
                        <p className="mt-12 text-xl font-bold">Recommended For You</p>

                        <div className="mt-4 grid grid-cols-6 gap-x-4 gap-y-6">
                            {
                                listedMovies.map((movie, index) => {
                                    return <MovieCard
                                        key={`${movie.media_type}-${movie.id}`}
                                        movie={movie}
                                        index={index}
                                        setIsActiveIndex={setRecommendedActiveIndex}
                                        isActiveIndex={recommendedActiveIndex}
                                        className="aspect-2/3 w-full"
                                    />
                                })
                            }
                        </div>
                    </>
                )
            }
        </div>
    )
}