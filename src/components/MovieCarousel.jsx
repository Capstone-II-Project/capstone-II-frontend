import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import MovieCard from "./MovieCard";

export default function MovieCarousel({ endpoint, type, title, customPath, tvCustomPath }) {
    const [allMovies, setAllMovies] = useState([]);
    const [errMessage, setErrMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [isActiveIndex, setIsActiveIndex] = useState(null);

    const rowId = `carousel-${title}`;

    const scrollLeft = () => {
        document.getElementById(rowId).scrollBy({ left: -1500, behavior: "smooth" });
    }

    const scrollRight = () => {
        document.getElementById(rowId).scrollBy({ left: 1500, behavior: "smooth" });
    }

    useEffect(() => {
        setLoading(true);
        setAllMovies([]);

        // isCancelled marks THIS run of the effect as stale once a newer run starts.
        // StrictMode runs this effect twice in dev (mount -> cleanup -> mount again),
        // and it also re-runs for real whenever title/type/endpoint/customPath change.
        // Without this flag, an old run's fetch can finish AFTER a newer run has
        // already started, and both would call setAllMovies - since they're often
        // fetching the exact same page, that produces genuine duplicate movies in
        // the list, not just a rendering glitch.
        let isCancelled = false;

        const key = import.meta.env.VITE_TMDB_KEY;

        const movieFetcher = async () => {
            try {

                let response1 = null;
                let response2 = null;


                if (customPath) {
                    if (type) {
                        // A single type was requested (e.g. type="movie" for Horror, which
                        // has no real tv genre). We still need ~40 combined results to
                        // slice down to 36, so we fetch TWO pages of that same type rather
                        // than skipping the second request. page2 is re-rolled until it
                        // differs from page1 - two independently random picks would have
                        // a real (1-in-5) chance of landing on the same page, which would
                        // silently bring back the exact-duplicate bug.
                        const page1 = Math.floor(Math.random() * 5) + 1;
                        let page2 = Math.floor(Math.random() * 5) + 1;

                        while (page2 === page1) {
                            page2 = Math.floor(Math.random() * 5) + 1;
                        }

                        [response1, response2] = await Promise.all([
                            fetch(`https://api.themoviedb.org/3/discover/${type}?${customPath}&api_key=${key}&page=${page1}`),
                            fetch(`https://api.themoviedb.org/3/discover/${type}?${customPath}&api_key=${key}&page=${page2}`)
                        ])
                    } else {
                        const randomPage = Math.floor(Math.random() * 5) + 1;

                        // Movie and tv genre IDs aren't the same system in TMDB (e.g. movie's
                        // Adventure/Fantasy/Sci-Fi are 12/14/878, but tv folds those into
                        // 10759 "Action & Adventure" and 10765 "Sci-Fi & Fantasy" instead), so
                        // one shared genre string can silently return almost nothing for tv.
                        // tvCustomPath lets the caller supply the correct tv-specific genre IDs;
                        // if it's not given, fall back to customPath, for rows where the ID
                        // happens to already match on both (like Comedy = 35 on both).
                        const tvQuery = tvCustomPath || customPath;

                        [response1, response2] = await Promise.all([
                            fetch(`https://api.themoviedb.org/3/discover/movie?${customPath}&api_key=${key}&page=${randomPage}`),
                            fetch(`https://api.themoviedb.org/3/discover/tv?${tvQuery}&api_key=${key}&page=${randomPage}`)
                        ])
                    }
                } else if (title === "Today's Picks") {
                    [response1, response2] = await Promise.all([
                        fetch(`https://api.themoviedb.org/3/trending/movie/day?api_key=${key}&page=1`),
                        fetch(`https://api.themoviedb.org/3/trending/tv/day?api_key=${key}&page=2`)
                    ])
                } else if (title === "Top Searches") {
                    // trending/all already mixes movies and tv together, each tagged
                    // with its own correct media_type - unlike the other branches, we
                    // don't need two different endpoints, just two pages of this one.
                    const page1 = Math.floor(Math.random() * 5) + 1;
                    let page2 = Math.floor(Math.random() * 5) + 1;

                    while (page2 === page1) {
                        page2 = Math.floor(Math.random() * 5) + 1;
                    }

                    [response1, response2] = await Promise.all([
                        fetch(`https://api.themoviedb.org/3/trending/all/day?api_key=${key}&page=${page1}`),
                        fetch(`https://api.themoviedb.org/3/trending/all/day?api_key=${key}&page=${page2}`)
                    ])
                } else {
                    [response1, response2] = await Promise.all([
                        fetch(`https://api.themoviedb.org/3/${type || `movie`}/${endpoint}?api_key=${key}&page=1`),
                        fetch(`https://api.themoviedb.org/3/${type || `tv`}/${endpoint}?api_key=${key}&page=2`)
                    ])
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
                ])


                const combined = [];

                if (title === "Top Searches") {
                    // Each item already has its own correct media_type from
                    // trending/all - don't overwrite it like the branches below do.
                    combined.push(...data1.results, ...data2.results);
                } else if (type === undefined) {
                    const beforeCombining1 = data1.results.map((singlMovie) => {
                        return {
                            ...singlMovie,
                            media_type: "movie"
                        }
                    })

                    const beforeCombining2 = data2.results.map((singleShow) => {
                        return {
                            ...singleShow,
                            media_type: "tv"
                        }
                    })

                    // combined.push(...beforeCombining1, ...beforeCombining2);

                    combined.push(...beforeCombining1, ...beforeCombining2);
                } else {
                    const beforeCombining1 = data1.results.map((singlMovie) => {
                        return {
                            ...singlMovie,
                            media_type: type
                        }
                    })

                    const beforeCombining2 = data2.results.map((singlMovie) => {
                        return {
                            ...singlMovie,
                            media_type: type
                        }
                    })

                    combined.push(...beforeCombining1, ...beforeCombining2);
                   //  combined.push(...data1.results, ...data2.results);
                }

                
                const sliced = combined.slice(0, 36);

                let i = 0;

                while (i < sliced.length) {
                    // If a newer run has already started, stop adding this stale
                    // run's picks into state - bail out of the loop entirely.
                    if (isCancelled) return;

                    const randomIndex = Math.floor(Math.random() * sliced.length);
                    const pickedElement = sliced[randomIndex];

                    setAllMovies((prev) => {
                        return [...prev, pickedElement];
                    })

                    sliced.splice(randomIndex, 1);
                }

            } catch (err) {
                // Also skip reporting an error from a run that's no longer relevant
                if (!isCancelled) setErrMessage(err.message);

            } finally {
                if (!isCancelled) setLoading(false)
            }
        }

        movieFetcher();

        // Cleanup runs right before the NEXT run of this effect starts (or when
        // the component unmounts). Flipping isCancelled here is what makes the
        // guards above actually work - this run is now "the old one".
        return () => {
            isCancelled = true;
        }
    }, [title, type, endpoint, customPath, tvCustomPath])


    if (loading) return <p>Loading the movies...</p>
    if (errMessage) return <p>Movies could not be fetched, something went wrong</p>

    return (
        <div className="px-8 pt-10">
            <h2 className="mb-3 text-xl font-bold text-white">{title}</h2>

            <div className="group relative overflow-hidden"> 
                <div id={rowId} className="flex gap-x-4 overflow-x-auto scrollbar-none">
                    {
                        allMovies.map((singleMovie, index) => {
                            return <MovieCard 
                                        key={`${singleMovie.media_type}-${singleMovie.id}`} 
                                        movie={singleMovie} 
                                        index={index} 
                                        setIsActiveIndex={setIsActiveIndex} 
                                        isActiveIndex={isActiveIndex}
                                    />
                        })
                    }
                </div>

                <button
                    type="button"
                    onClick={scrollLeft}
                    className="absolute left-0 top-0 h-full bg-linear-to-r from-black/70 to-transparent px-2 text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                    <ChevronLeft className="h-10 w-10" />
                </button>

                <button
                    type="button"
                    onClick={scrollRight}
                    className="absolute right-0 top-0 h-full bg-linear-to-l from-black/70 to-transparent px-2 text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                    <ChevronRight className="h-10 w-10" />
                </button>
            </div>
        </div>
    )
}
