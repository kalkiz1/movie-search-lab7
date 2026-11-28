
import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import MovieCard from "../components/MovieCard.jsx";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("q") || "";
  const page = Math.max(
    1,
    Math.min(100, parseInt(searchParams.get("page"), 10) || 1)
  );

  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [totalResults, setTotalResults] = useState(0);

  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");

  const [revision, setRevision] = useState(0);
  const immediateRef = useRef(false);

  const [history, setHistory] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("movieHistory") || "[]"
      );

      return Array.isArray(saved)
        ? saved.filter((item) => typeof item === "string")
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("movieHistory", JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    const controller = new AbortController();
    const value = query.trim();

    const delay = immediateRef.current ? 0 : 500;
    immediateRef.current = false;

    const timer = setTimeout(async () => {
      if (!value) {
        setMovies([]);
        setTotalResults(0);
        setStatus("idle");
        setError("");
        return;
      }

      setStatus("loading");
      setError("");
      setMovies([]);

      try {
        if (!API_KEY) {
          throw new Error("Не указан API-ключ");
        }

        const response = await fetch(
          `https://www.omdbapi.com/?s=${encodeURIComponent(value)}&page=${page}&apikey=${API_KEY}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Ошибка HTTP: " + response.status);
        }

        const data = await response.json();

        if (controller.signal.aborted) return;

        if (data.Error) {
          if (data.Error === "Movie not found!") {
            setMovies([]);
            setTotalResults(0);
            setStatus("success");
            return;
          }

          throw new Error(data.Error);
        }

        setMovies(data.Search || []);
        setTotalResults(Number(data.totalResults) || 0);
        setStatus("success");

        if (page === 1) {
          setHistory((prev) => [
            value,
            ...prev.filter(
              (item) =>
                item.toLowerCase() !== value.toLowerCase()
            ),
          ].slice(0, 5));
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        setMovies([]);
        setTotalResults(0);
        setStatus("error");
        setError(err.message);
      }
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, page, revision]);

  function updateSearch(value, pageNumber = 1, replace = false) {
    const params = new URLSearchParams();

    if (value) {
      params.set("q", value);
    }

    if (pageNumber > 1) {
      params.set("page", String(pageNumber));
    }

    setSearchParams(params, { replace });
  }

  function handleQueryChange(e) {
    const value = e.target.value;

    setStatus("idle");
    setMovies([]);
    setTotalResults(0);
    setError("");

    updateSearch(value, 1, true);
  }

  function handleSubmit(e) {
    e.preventDefault();

    immediateRef.current = true;
    updateSearch(query, 1);
    setRevision((prev) => prev + 1);
  }

  function handleHistoryClick(item) {
    immediateRef.current = true;
    setStatus("loading");
    updateSearch(item, 1);
    setRevision((prev) => prev + 1);
  }

  function changePage(pageNumber) {
    immediateRef.current = true;
    setStatus("loading");
    updateSearch(query, pageNumber);
  }

  const totalPages = Math.min(
    100,
    Math.ceil(totalResults / 10)
  );

  const filteredMovies = movies.filter((movie) => {
    const year = parseInt(movie.Year, 10);

    return (
      (!yearFrom || year >= Number(yearFrom)) &&
      (!yearTo || year <= Number(yearTo))
    );
  });

  return (
    <main className="container">
      <header className="header">
        <h1>Поиск фильмов</h1>
        <p>Найдите любимые фильмы и сериалы</p>
      </header>

      <form className="search-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Введите название фильма..."
          value={query}
          onChange={handleQueryChange}
        />

        <button disabled={status === "loading"}>
          {status === "loading" ? "Поиск..." : "Найти"}
        </button>
      </form>

      <p className="search-hint">
        Поиск запускается автоматически при вводе названия
      </p>

      <div className="year-filters">
        <input
          type="number"
          placeholder="Год от"
          value={yearFrom}
          onChange={(e) => setYearFrom(e.target.value)}
        />

        <input
          type="number"
          placeholder="Год до"
          value={yearTo}
          onChange={(e) => setYearTo(e.target.value)}
        />

        <button
          onClick={() => {
            setYearFrom("");
            setYearTo("");
          }}
        >
          Сбросить
        </button>
      </div>

      {history.length > 0 && (
        <div className="history">
          <p>Недавние запросы</p>

          <div className="history-list">
            {history.map((item) => (
              <button
                key={item}
                onClick={() => handleHistoryClick(item)}
              >
                {item}
              </button>
            ))}

            <button
              className="history-clear"
              onClick={() => setHistory([])}
            >
              Очистить
            </button>
          </div>
        </div>
      )}

      {status === "idle" && (
        <p className="message">
          {query.trim()
            ? "Ожидание завершения ввода..."
            : "Введите название фильма."}
        </p>
      )}

      {status === "loading" && (
        <div className="loading">
          <div className="spinner" />
          <p>Загрузка...</p>
        </div>
      )}

      {status === "error" && (
        <p className="error">Ошибка: {error}</p>
      )}

      {status === "success" && movies.length === 0 && (
        <p className="message">Ничего не найдено.</p>
      )}

      {status === "success" && movies.length > 0 && (
        <>
          <p className="results-count">
            Найдено: {totalResults} · На странице:{" "}
            {filteredMovies.length}
          </p>

          {filteredMovies.length === 0 && (
            <p className="message">
              На этой странице нет фильмов выбранных годов.
            </p>
          )}

          <div className="movie-list">
            {filteredMovies.map((movie) => (
              <MovieCard
                key={movie.imdbID}
                movie={movie}
              />
            ))}
          </div>

          <div className="pagination">
            <button
              disabled={page <= 1}
              onClick={() => changePage(page - 1)}
            >
              ← Предыдущая
            </button>

            <span>
              {page} / {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() => changePage(page + 1)}
            >
              Следующая →
            </button>
          </div>
        </>
      )}
    </main>
  );
}
