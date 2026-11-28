
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import MovieCard from "../components/MovieCard.jsx";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

export default function HomePage() {
    const [movies, setMovies] = useState([]);
    const [status, setStatus] = useState("loading");
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadMovies() {
            try {
                const response = await fetch(
                    `https://www.omdbapi.com/?s=Marvel&apikey=${API_KEY}`,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("Ошибка HTTP: " + response.status);
                }

                const data = await response.json();

                if (controller.signal.aborted) return;

                if (data.Error) {
                    throw new Error(data.Error);
                }

                setMovies(data.Search || []);
                setStatus("success");
            } catch (err) {
                if (controller.signal.aborted) return;

                setError(err.message);
                setStatus("error");
            }
        }

        loadMovies();

        return () => controller.abort();
    }, []);

    return (
        <main className="container">
            <header className="header">
                <h1>MovieSearch</h1>
                <p>Откройте для себя мир кино</p>

                <Link to="/search" className="primary-link">
                    Найти фильм
                </Link>
            </header>

            <h2 className="section-title">Популярные фильмы</h2>

            {status === "loading" && (
                <div className="loading">
                    <div className="spinner" />
                    <p>Загрузка фильмов...</p>
                </div>
            )}

            {status === "error" && (
                <p className="error">{error}</p>
            )}

            {status === "success" && (
                <div className="movie-list">
                    {movies.map((movie) => (
                        <MovieCard key={movie.imdbID} movie={movie} />
                    ))}
                </div>
            )}
        </main>
    );
}
