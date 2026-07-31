import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import HeaderCollection from "../components/HeaderCollection";
import MovieCarousel from "../components/MovieCarousel";

export default function Home() {
    const [headerCollection, setHeaderCollection] = useState([]);
    const [headerError, setHeaderError] = useState("");
    const [headerLoading, setHeaderLoading] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [isClicked, setIsClicked] = useState(false);

    useEffect(() => {
        const key = import.meta.env.VITE_TMDB_KEY;
        const url = `https://api.themoviedb.org/3/movie/popular?api_key=${key}`;

        setHeaderLoading(true);
        setHeaderError("");

        const headerFetcher = async () => {
            try {

                const [seriesRes, moviesRes] = await Promise.all([
                    fetch(`https://api.themoviedb.org/3/tv/on_the_air?api_key=${key}&page=1`),
                    fetch(`https://api.themoviedb.org/3/movie/now_playing?api_key=${key}&page=1`)
                ])

                if (!seriesRes.ok || !moviesRes.ok) {
                    const failedResponse = !seriesRes.ok ? seriesRes : moviesRes;

                    const errData = await failedResponse.json().catch(() => null)

                    setHeaderError(
                        errData?.status_message ||
                        `Could not retrieve data. Status: ${failedResponse.status}`
                    );

                    return;
                }

                const [seriesData, moviesData] = await Promise.all([
                    seriesRes.json(),
                    moviesRes.json()
                ])

                const filteredSeries = seriesData.results.slice(0, 5).map((item) => ({ ...item, media_type: "tv" }));
                const filteredMovies = moviesData.results.slice(0, 5).map((item) => ({ ...item, media_type: "movie" }));

                setHeaderCollection([...filteredMovies, ...filteredSeries]);

            } catch (err) {
                setHeaderError(err.message);

            } finally {
                setHeaderLoading(false);
            }
        }

        headerFetcher();
    }, [])


    const goToNext = () => {
        setActiveIndex((prev) => {
            return (prev + 1) % headerCollection.length;
        })

        setIsClicked(true);
    }

    const goToPrev = () => {
        setActiveIndex((prev) => {
            return (prev - 1 + headerCollection.length) % headerCollection.length;
        })

        setIsClicked(true);
    }


    useEffect(() => {
        if (headerCollection.length === 0) return;

        const intervalId = setInterval(() => {
            goToNext();
        }, 10000);
        
        return () => {
            return clearInterval(intervalId) 
        }

    }, [headerCollection, activeIndex])


    if (headerLoading) return <p>Loading the movies...</p>
    if (headerError) return <p>Movies could not be fetched, something went wrong</p>

    return (
        <>
            <section className="relative h-screen w-full" >
                {
                    headerCollection.map((singElem, index) => {
                        return <HeaderCollection key={singElem.id} movie={singElem} isActive={index === activeIndex} />
                    })
                }

                <button
                    type="button"
                    onClick={goToPrev}
                    className="absolute left-4 top-1/2 z-10 -translate-y-1/2 text-white/70 hover:text-white transition-colors"
                >
                    <ChevronLeft className="h-10 w-10" />
                </button>

                <button
                    type="button"
                    onClick={goToNext}
                    className="absolute right-4 top-1/2 z-10 -translate-y-1/2 text-white/70 hover:text-white transition-colors"
                >
                    <ChevronRight className="h-10 w-10" />
                </button>

                <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-x-2">
                    {
                        headerCollection.map((_, index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() => setActiveIndex(index)}
                                className={`h-2 w-2 rounded-full transition-colors ${index === activeIndex ? "bg-white" : "bg-white/40"
                                    }`}
                            />
                        ))
                    }
                </div>
            </section>

            <section>
                <MovieCarousel title="Today's Picks"/>
            </section>

            <section>
                <MovieCarousel title="Need a Laugh?" customPath="with_genres=35&sort_by=popularity.desc" />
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
                    title="Currently Releasing Shows"
                    type="tv"
                    endpoint="on_the_air"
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
                    title="Discover a New World"
                    customPath="with_genres=12|14|878&sort_by=popularity.desc"
                    tvCustomPath="with_genres=10759|10765&sort_by=popularity.desc"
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
                    title="Here for the Drama"
                    customPath="with_genres=18&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Popular Movies"
                    type="movie"
                    endpoint="popular"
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
                    title="A Scary Good Time"
                    type="movie"
                    customPath="with_genres=27&sort_by=popularity.desc"
                />
            </section>

            <section>
                <MovieCarousel
                    title="Heroes! Villains! Spandex!"
                    customPath="with_keywords=9715&sort_by=popularity.desc" 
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
                    title="Crime"
                    customPath="with_genres=80&sort_by=popularity.desc"
                />
            </section>
            
            <search>
                <MovieCarousel
                    title="Adult Swim Summer"
                    type="tv"
                    customPath="with_networks=80&with_genres=16|35&sort_by=popularity.desc"
                />
            </search>
        </>


    )
}