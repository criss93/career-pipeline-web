import { Link, Outlet } from "@tanstack/react-router";

export const AppLayout = () => (
  <main className="app-shell">
    <nav className="app-nav" aria-label="Primary navigation">
      <Link to="/" className="app-nav__brand">
        Career Pipeline
      </Link>
      <div className="app-nav__links">
        <Link to="/" activeProps={{ className: "app-nav__link app-nav__link--active" }} className="app-nav__link">
          Home
        </Link>
        <Link
          to="/analytics"
          activeProps={{ className: "app-nav__link app-nav__link--active" }}
          className="app-nav__link"
        >
          Analytics
        </Link>
        <Link
          to="/companies"
          activeProps={{ className: "app-nav__link app-nav__link--active" }}
          className="app-nav__link"
        >
          Companies
        </Link>
      </div>
    </nav>
    <Outlet />
  </main>
);
