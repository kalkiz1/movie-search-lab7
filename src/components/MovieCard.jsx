
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const plotCache = new Map();

export default function MovieCard({ movie }) {
  const [imageError, setImageError] = useState(false);
  const [plot, setPlot] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        if (plotCache.has(movie.imdbID)) {
          setPlot(plotCache.get(movie.imdbID));
          return;
        }

        const response = await fetch(
          `https://www.omdbapi.com/?i=${movie.imdbID}&apikey=${API_KEY}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Ошибка загрузки");
        }

        const data = await response.json();

        if (data.Error) {
          throw new Error(data.Error);
        }

        const description =
          data.Plot && data.Plot !== "N/A"
            ? data.Plot
            : "Описание отсутствует";

        plotCache.set(movie.imdbID, description);
        setPlot(description);
      } catch (error) {
        if (error.name !== "AbortError") {
          setPlot("Не удалось загрузить описание");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [movie.imdbID]);

  const hasPoster =
    movie.Poster &&
    movie.Poster !== "N/A" &&
    !imageError;

  return (
    <Link
      to={`/movie/${movie.imdbID}`}
      state={{ movie }}
      className="movie-card-link"
    >
      <article className="movie-card">
        <img
          className="poster"
          src={hasPoster ? movie.Poster : "/no-poster.svg"}
          alt={movie.Title}
          onError={() => setImageError(true)}
        />

        <div className="movie-info">
          <h3>{movie.Title}</h3>
          <p>Год: {movie.Year}</p>

          <span className="movie-type">
            {movie.Type}
          </span>

          {loading ? (
            <div className="plot-loading">
              <div className="spinner spinner--small" />
            </div>
          ) : (
            <p className="movie-plot">{plot}</p>
          )}

          <span className="movie-more">
            Подробнее →
          </span>
        </div>
      </article>
    </Link>
  );
}
