import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import useTmdbPopularMovies from '../hooks/useTmdbPopularMovies';
import MovieRow from './MovieRow';

export default function TmdbPopularSection() {
  const { searchQuery } = useApp();
  const { movies, loading, error, retry } = useTmdbPopularMovies();
  const query = searchQuery.trim().toLowerCase();

  const filteredMovies = useMemo(() => movies.filter((movie) => {
    if (!query) return true;
    return `${movie.title} ${(movie.genres || []).join(' ')}`.toLowerCase().includes(query);
  }), [movies, query]);

  if (loading) {
    return (
      <section className="tmdb-api-status" aria-live="polite">
        <span className="tmdb-api-label">LIVE CATALOGUE · TMDB</span>
        <p>Loading popular movies…</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="tmdb-api-status tmdb-api-error" role="status">
        <div>
          <span className="tmdb-api-label">LIVE CATALOGUE · TMDB</span>
          <p>{error}</p>
          <small>Your original CineFlix catalogue is still available below.</small>
        </div>
        <button type="button" className="tmdb-retry-button" onClick={retry}>Retry</button>
      </section>
    );
  }

  if (!filteredMovies.length) {
    return (
      <section className="tmdb-api-status" aria-live="polite">
        <span className="tmdb-api-label">LIVE CATALOGUE · TMDB</span>
        <p>{query ? 'No TMDB titles match your search.' : 'TMDB returned no popular movies.'}</p>
      </section>
    );
  }

  return (
    <>
      <MovieRow title="Popular Movies · Live from TMDB" movies={filteredMovies} />
      <p className="tmdb-inline-credit">Movie catalogue and poster data provided by <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">TMDB</a>.</p>
    </>
  );
}
