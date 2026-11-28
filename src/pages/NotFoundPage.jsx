
import { Link } from "react-router-dom";

export default function NotFoundPage() {
    return (
        <main className="container not-found">
            <h1>404</h1>
            <h2>Страница не найдена</h2>
            <p>Такой страницы не существует.</p>

            <Link to="/" className="primary-link">
                На главную
            </Link>
        </main>
    );
}
