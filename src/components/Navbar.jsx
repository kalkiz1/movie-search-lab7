
import { NavLink } from "react-router-dom";

export default function Navbar() {
    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <NavLink to="/" className="navbar-logo">
                    MovieSearch
                </NavLink>

                <div className="navbar-links">
                    <NavLink to="/" end>
                        Главная
                    </NavLink>

                    <NavLink to="/search">
                        Поиск
                    </NavLink>
                </div>
            </div>
        </nav>
    );
}
