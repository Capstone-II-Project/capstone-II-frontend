import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { Search as SearchIcon, ChevronLeft, ChevronRight } from "lucide-react";

import MovieCarousel from "../components/MovieCarousel";
import MovieCard from "../components/MovieCard";

const GENRE_GRID_MINIMUM = 100;

export default function Search() {
    const [genres, setGenres] = useState([]);
    const [errMessage, setErrMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [query, setQuery] = useState("");

    // The selected genre lives in the URL (?genre=Name), not local state - that
    // way navigating to a movie's details page and pressing back restores the
    // exact genre you were viewing, instead of resetting to Recommended every
    // time this page remounts. genres.find(...) returns null (Recommended) if
    // the URL doesn't name a genre, or if genres hasn't finished loading yet.
    const [searchParams, setSearchParams] = useSearchParams();
    const selectedGenreName = searchParams.get("genre");
    const selectedGenre = genres.find((genre) => genre.name === selectedGenreName) || null;

    const selectGenre = (genre) => {
        if (genre) {
            setSearchParams({ genre: genre.name });
        } else {
            setSearchParams({});
        }
    }

    const [genreMovies, setGenreMovies] = useState([]);
    const [genreLoading, setGenreLoading] = useState(false);
    const [genreErrMessage, setGenreErrMessage] = useState("");
    const [genreActiveIndex, setGenreActiveIndex] = useState(null);

    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchErrMessage, setSearchErrMessage] = useState("");
    const [searchActiveIndex, setSearchActiveIndex] = useState(null);

    const genreRowId = "genre-pill-row";

    const scrollGenresLeft = () => {
        document.getElementById(genreRowId).scrollBy({ left: -1500, behavior: "smooth" });
    }

    const scrollGenresRight = () => {
        document.getElementById(genreRowId).scrollBy({ left: 1500, behavior: "smooth" });
    }

    useEffect(() => {
        const genreFetcher = async () => {
            const key = import.meta.env.VITE_TMDB_KEY;
            setIsLoading(true);
            setErrMessage("")

            try {
                const [response1, response2] = await Promise.all([
                    fetch(`https://api.themoviedb.org/3/genre/movie/list?api_key=${key}`),
                    fetch(`https://api.themoviedb.org/3/genre/tv/list?api_key=${key}`)
                ])

                if (!response1.ok || !response2.ok) {
                    const failedResponse = !response1.ok ? response1 : response2;

                    const errData = await failedResponse.json().catch(() => null)

                    setErrMessage(
                        errData?.status_message ||
                        `Could not retrieve data. Status: ${failedResponse.status}`
                    );

                    return;
                }

                const [data1, data2] = await Promise.all([
                    response1.json(),
                    response2.json()
                ])

                // Some genres exist for both movies and tv under the same name (Comedy,
                // Crime, Drama...), but that's not guaranteed to mean the same id - and
                // some only exist for one type at all (Horror is movie-only, Soap is
                // tv-only). Each entry keeps its own movieId/tvId so callers know exactly
                // which id to use for which type, instead of assuming they match.
                const combined = [];

                data1.genres.forEach((movieGenre) => {
                    combined.push({
                        name: movieGenre.name,
                        movieId: movieGenre.id,
                        tvId: null
                    });
                });

                data2.genres.forEach((tvGenre) => {
                    const existing = combined.find((genre) => genre.name === tvGenre.name);

                    if (existing) {
                        existing.tvId = tvGenre.id;
                    } else {
                        combined.push({
                            name: tvGenre.name,
                            movieId: null,
                            tvId: tvGenre.id
                        });
                    }
                });

                setGenres(combined);

            } catch (err) {
                setErrMessage(err.message)
            } finally {
                setIsLoading(false)
            }
        }

        genreFetcher();
    }, [])

    useEffect(() => {
        if (!selectedGenre) {
            setGenreMovies([]);
            return;
        }

        const key = import.meta.env.VITE_TMDB_KEY;

        // TMDB returns 20 results per page. If both movieId and tvId exist,
        // splitting the minimum across two types and rounding up per type
        // comfortably clears it (60+60=120); if only one type exists for this
        // genre, that type alone needs enough pages to reach it by itself.
        const typeCount = (selectedGenre.movieId && selectedGenre.tvId) ? 2 : 1;
        const pagesPerType = Math.ceil(GENRE_GRID_MINIMUM / 20 / typeCount);
        const pageNumbers = Array.from({ length: pagesPerType }, (_, i) => i + 1);

        const genreMovieFetcher = async () => {
            setGenreLoading(true);
            setGenreErrMessage("");

            try {
                const moviePromises = selectedGenre.movieId
                    ? pageNumbers.map((page) =>
                        fetch(`https://api.themoviedb.org/3/discover/movie?with_genres=${selectedGenre.movieId}&sort_by=popularity.desc&api_key=${key}&page=${page}`)
                            .then((res) => res.json())
                            .then((data) => data.results.map((movie) => ({ ...movie, media_type: "movie" })))
                    )
                    : [];

                const tvPromises = selectedGenre.tvId
                    ? pageNumbers.map((page) =>
                        fetch(`https://api.themoviedb.org/3/discover/tv?with_genres=${selectedGenre.tvId}&sort_by=popularity.desc&api_key=${key}&page=${page}`)
                            .then((res) => res.json())
                            .then((data) => data.results.map((show) => ({ ...show, media_type: "tv" })))
                    )
                    : [];

                const pageResults = await Promise.all([...moviePromises, ...tvPromises]);

                setGenreMovies(pageResults.flat());

            } catch (err) {
                setGenreErrMessage(err.message);

            } finally {
                setGenreLoading(false);
            }
        }

        genreMovieFetcher();
    }, [selectedGenre])

    useEffect(() => {
        if (!query.trim()) {
            setSearchResults([]);
            return;
        }

        const key = import.meta.env.VITE_TMDB_KEY;

        // Debounce - wait until the user pauses typing before actually firing
        // a request, instead of hitting TMDB on every single keystroke. If
        // query changes again before this fires, the cleanup below cancels
        // this timer, so only the last keystroke's timer ever survives.
        const timer = setTimeout(() => {
            const searchFetcher = async () => {
                setSearchLoading(true);
                setSearchErrMessage("");

                try {
                    const response = await fetch(`https://api.themoviedb.org/3/search/multi?query=${encodeURIComponent(query)}&api_key=${key}`);

                    if (!response.ok) {
                        const errData = await response.json().catch(() => null);

                        setSearchErrMessage(
                            errData?.status_message || `Could not search. Status: ${response.status}`
                        );

                        return;
                    }

                    const data = await response.json();

                    // search/multi also returns people (actors, directors...) -
                    // only movies and tv shows are actually renderable as cards.
                    const filtered = data.results.filter((result) => {
                        return result.media_type === "movie" || result.media_type === "tv";
                    })

                    setSearchResults(filtered);

                } catch (err) {
                    setSearchErrMessage(err.message);

                } finally {
                    setSearchLoading(false);
                }
            }

            searchFetcher();
        }, 500);

        return () => clearTimeout(timer);
    }, [query])

    return (
        <>
            <div className="px-6 pt-24">
                <div className="flex items-center gap-3 rounded-md border-2 border-transparent bg-neutral-800 px-4 py-5 transition-colors focus-within:border-white w-390 ml-8">
                    <SearchIcon className="h-5 w-5 text-gray-400" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Find movies, shows, and more"
                        className="w-full bg-transparent text-white placeholder-gray-500 focus:outline-none text-2xl"
                    />
                </div>
            </div>

            <div className="group relative overflow-hidden px-6 py-4">
                <div id={genreRowId} className="flex gap-3 overflow-x-auto scrollbar-none">
                    <button
                        type="button"
                        onClick={() => selectGenre(null)}
                        className={`shrink-0 rounded-full px-5 py-2 font-bold transition-colors ${selectedGenre === null ? "bg-white text-black" : "bg-neutral-800 text-white hover:bg-neutral-700"
                            }`}
                    >
                        Recommended
                    </button>

                    {
                        genres.map((genre) => {
                            return (
                                <button
                                    key={genre.name}
                                    type="button"
                                    onClick={() => selectGenre(genre)}
                                    className={`shrink-0 rounded-full px-5 py-2 font-semibold transition-colors ${selectedGenre?.name === genre.name ? "bg-white text-black" : "bg-neutral-800 text-white hover:bg-neutral-700"
                                        }`}
                                >
                                    {genre.name}
                                </button>
                            )
                        })
                    }
                </div>

                <button
                    type="button"
                    onClick={scrollGenresLeft}
                    className="absolute left-0 top-0 h-full bg-linear-to-r from-black/70 to-transparent px-2 text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                    <ChevronLeft className="h-8 w-8" />
                </button>

                <button
                    type="button"
                    onClick={scrollGenresRight}
                    className="absolute right-0 top-0 h-full bg-linear-to-l from-black/70 to-transparent px-2 text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                    <ChevronRight className="h-8 w-8" />
                </button>
            </div>

            {!query.trim() && selectedGenre === null && (
            <>
            <section>
                <MovieCarousel
                    title="Popular Movies"
                    type="movie"
                    endpoint="popular"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Popular Tv Shows"
                    type="tv"
                    endpoint="popular"
                />
            </section>

            <section>
                <MovieCarousel
                    title="A Fistful of Action"
                    customPath="with_genres=28&sort_by=popularity.desc"
                    tvCustomPath="with_genres=10759&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Here for the Drama"
                    customPath="with_genres=18&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel title="Need a Laugh?" customPath="with_genres=35&sort_by=popularity.desc" />
            </section>

            <section>
                <MovieCarousel
                    title="Discover a New World"
                    customPath="with_genres=12|14|878&sort_by=popularity.desc"
                    tvCustomPath="with_genres=10759|10765&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel title="Top Searches" />
            </section>

            <section>
                <MovieCarousel
                    title="Heroes! Villains! Spandex!"
                    customPath="with_keywords=9715&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Critically Acclaimed Movies"
                    type="movie"
                    endpoint="top_rated"
                    customPath="sort_by=vote_average.desc&vote_count.gte=200"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Watch With the Family"
                    customPath="with_genres=10751&sort_by=popularity.desc&vote_count.gte=100&include_adult=false"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Familiar Favorite Movies"
                    type="movie"
                    customPath="sort_by=popularity.desc&vote_count.gte=1000"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Familiar Favorite Shows"
                    type="tv"
                    customPath="sort_by=popularity.desc&vote_count.gte=1000"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Just Added Movies"
                    type="movie"
                    endpoint="now_playing"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Animated Adventures"
                    customPath="with_genres=16&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Adrenaline Rush"
                    customPath="with_genres=28|12&sort_by=popularity.desc"
                    tvCustomPath="with_genres=10759&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel
                    title="War Stories"
                    customPath="with_genres=10752&sort_by=popularity.desc"
                    tvCustomPath="with_genres=10768&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Mystery & Suspense"
                    customPath="with_genres=9648&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Chills and Thrills"
                    type="movie"
                    customPath="with_genres=27&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Wild West"
                    customPath="with_genres=37&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Romance Movies"
                    type="movie"
                    customPath="with_genres=10749&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Newly Released Shows"
                    type="tv"
                    endpoint="on_the_air"
                />
            </section>

            <section>
                <MovieCarousel
                    title="True Crime"
                    customPath="with_genres=80&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Documentaries"
                    customPath="with_genres=99&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Edge of Your Seat"
                    type="movie"
                    customPath="with_genres=53&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Stepping Back in Time"
                    type="movie"
                    customPath="with_genres=36&sort_by=popularity.desc"
                />
            </section>
            </>
            )}

            {!query.trim() && selectedGenre !== null && (
                <div className="px-6 pb-12">
                    {genreLoading && <p className="text-white">Loading...</p>}
                    {genreErrMessage && <p className="text-white">{genreErrMessage}</p>}

                    <div className="grid grid-cols-6 gap-x-4 gap-y-6">
                        {
                            genreMovies.map((movie, index) => {
                                return <MovieCard
                                    key={`${movie.media_type}-${movie.id}`}
                                    movie={movie}
                                    index={index}
                                    setIsActiveIndex={setGenreActiveIndex}
                                    isActiveIndex={genreActiveIndex}
                                    className="aspect-2/3 w-full"
                                />
                            })
                        }
                    </div>
                </div>
            )}

            {query.trim() && (
                <div className="px-6 pb-12">
                    {searchLoading && <p className="text-white">Loading...</p>}
                    {searchErrMessage && <p className="text-white">{searchErrMessage}</p>}
                    {!searchLoading && !searchErrMessage && searchResults.length === 0 && (
                        <p className="text-white">No results found for "{query}"</p>
                    )}

                    <div className="grid grid-cols-6 gap-x-4 gap-y-6">
                        {
                            searchResults.map((movie, index) => {
                                return <MovieCard
                                    key={`${movie.media_type}-${movie.id}`}
                                    movie={movie}
                                    index={index}
                                    setIsActiveIndex={setSearchActiveIndex}
                                    isActiveIndex={searchActiveIndex}
                                    className="aspect-2/3 w-full"
                                />
                            })
                        }
                    </div>
                </div>
            )}
        </>
    )
}