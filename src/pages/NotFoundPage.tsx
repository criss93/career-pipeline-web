import { Link } from "@tanstack/react-router";

export const NotFoundPage = () => (
  <section className="not-found-page" aria-label="Page not found">
    <p>404</p>
    <h1>Page not found</h1>
    <span>The route you opened does not exist in this workspace.</span>
    <Link to="/" className="primary-button">
      Back home
    </Link>
  </section>
);
