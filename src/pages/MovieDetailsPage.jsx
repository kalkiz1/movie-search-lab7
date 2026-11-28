
import { useState, useEffect } from "react";
import {
    useParams,
    useNavigate,
    useLocation,
} from "react-router-dom";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

export default function MovieDetailsPage() {
    const { id } = useParams();

    return <MovieDetails key={id} id={id} />;
}

function MovieDetails({ id }) {
    const navigate = useNavigate();
    const location = useLocation();

    const [movie, setMovie] = useState(
        location.state?.movie?.imdbID === id
            ? location.state.movie
            : null
    );

    const [status, setStatus] = useState("loading");
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadMovie() {
            try {
                const response = await fetch(
                    `https://www.omdbapi.com/?i=${encodeURIComponent(id)}&plot=full&apikey=${API_KEY}`,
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

                setMovie(data);
                setStatus("success");
            } catch (err) {
                if (controller.signal.aborted) return;

                setError(err.message);
                setStatus("error");
            }
        }

        loadMovie();

        return () => controller.abort();
    }, [id]);

    function handleBack() {
        if (location.state?.movie) {
            navigate(-1);
        } else {
            navigate("/search");
        }
    }

    return (
        <main className="container">
            <button className="back-button" onClick={handleBack}>
                ← Назад
            </button>

            {status === "loading" && (
                <div className="loading">
                    <div className="spinner" />
                    <p>Загрузка информации...</p>
                </div>
            )}

            {status === "error" && (
                <p className="error">Ошибка: {error}</p>
            )}

            {movie && status !== "error" && (
                <div className="movie-details">
                    <img
                        className="details-poster"
                        src={
                            movie.Poster && movie.Poster !== "N/A"
                                ? movie.Poster
                                : "/no-poster.svg"
                        }
                        alt={movie.Title}
                        onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "/no-poster.svg";
                        }}
                    />

                    <div className="details-info">
                        <h1>{movie.Title}</h1>

                        <p className="details-subtitle">
                            {movie.Year} · {movie.Type}
                        </p>

                        {status === "success" && (
                            <>
                                <div className="rating">
                                    IMDb: {movie.imdbRating}
                                </div>

                                <div className="details-meta">
                                    <p><strong>Жанр:</strong> {movie.Genre}</p>
                                    <p><strong>Режиссёр:</strong> {movie.Director}</p>
                                    <p><strong>Актёры:</strong> {movie.Actors}</p>
                                    <p><strong>Длительность:</strong> {movie.Runtime}</p>
                                    <p><strong>Страна:</strong> {movie.Country}</p>
                                    <p><strong>Дата выхода:</strong> {movie.Released}</p>
                                    <p><strong>Награды:</strong> {movie.Awards}</p>
                                </div>

                                <h2>Описание</h2>
                                <p className="details-plot">{movie.Plot}</p>
                            </>
                        )}
                    </div>
                </div>
            )}
        </main>
    );
}
