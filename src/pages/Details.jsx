import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getMovieDetails } from '../services/tmdb';
import { updateSavedTmdbMetadata } from '../services/tmdbStorage';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MovieRow from '../components/MovieRow';
import ImageWithFallback from '../components/ImageWithFallback';

const DEFAULT_MOVIE = {
  title: 'Interstellar', year: '2024', match: '95% Match', rating: '★ 8.5', age: 'U/A 16+', duration: '2h 15m', quality: '4K',
  genres: ['Sci-Fi', 'Action', 'Thriller'], director: 'Christopher Nolan', cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
  description: 'An exhilarating cinematic streaming journey packed with breathtaking suspense and cutting-edge visual sequences.',
  poster: '/assets/images/fallback-poster.svg', backdrop: '/assets/images/hero-fallback.svg',
};

export default function Details({ catalogue }) {
  const [searchParams] = useSearchParams();
  const { myList, toggleMyList } = useApp();
  const title = searchParams.get('title') || 'Interstellar';
  const tmdbId = searchParams.get('tmdbId');
  const [tmdbMovie, setTmdbMovie] = useState(null);
  const [tmdbError, setTmdbError] = useState('');
  const [tmdbLoading, setTmdbLoading] = useState(Boolean(tmdbId));

  useEffect(() => {
    let isActive = true;

    if (!tmdbId) {
      setTmdbMovie(null);
      setTmdbError('');
      setTmdbLoading(false);
      return undefined;
    }

    setTmdbLoading(true);
    setTmdbError('');

    getMovieDetails(tmdbId)
      .then((data) => {
        if (isActive) setTmdbMovie(data);
      })
      .catch((error) => {
        if (isActive) {
          setTmdbMovie(null);
          setTmdbError(error.message || 'Unable to load movie details from TMDB.');
        }
      })
      .finally(() => {
        if (isActive) setTmdbLoading(false);
      });

    return () => { isActive = false; };
  }, [tmdbId]);

  const movie = tmdbMovie || catalogue.movies[title] || { ...DEFAULT_MOVIE, title };
  const saved = myList.includes(movie.title);

  const recommendations = useMemo(() => catalogue.collections.details
    .filter((item) => item.title !== movie.title)
    .map((item) => ({ ...(catalogue.movies[item.title] || {}), ...item, ...(catalogue.movies[item.title] || {}) })), [catalogue, movie.title]);

  const toggleSaved = () => {
    const succeeded = toggleMyList(movie.title);
    if (!succeeded) {
      window.alert('CineFlix could not update My List. Please check that Local Storage is enabled.');
      return;
    }
    if (movie.tmdbId) updateSavedTmdbMetadata(movie, !saved);
  };

  return (
    <>
      <Header active="/movies" showSearch={false} />
      <main className="details-page">
        <section className="details-backdrop" aria-hidden="true">
          <ImageWithFallback src={movie.backdrop || movie.poster} alt="" hero />
          <div className="details-overlay" />
        </section>
        <section className="details-content">
          <Link to="/" className="back-link">← Back to Home</Link>
          <p className="hero-kicker">{tmdbMovie ? 'Movie data provided by TMDB' : 'CineFlix Original Spotlight'}</p>
          <h1>{movie.title}</h1>
          {tmdbLoading && <p className="tmdb-detail-status" role="status">Loading live movie details…</p>}
          {tmdbError && <p className="tmdb-detail-error" role="status">{tmdbError} Showing the local CineFlix details where available.</p>}
          <div className="hero-meta">
            {movie.match && <span className="match-score">{movie.match}</span>}
            {movie.rating && <span className="rating-badge">{movie.rating}</span>}
            {(movie.year || movie.releaseYear) && <span>{movie.year || movie.releaseYear}</span>}
            {movie.age && <span className="age-rating">{movie.age}</span>}
            {movie.duration && <span>{movie.duration}</span>}
            {movie.quality && <span className="hd-badge">{movie.quality} Ultra HD</span>}
          </div>
          <p className="details-description">{movie.description || DEFAULT_MOVIE.description}</p>
          <div className="hero-actions">
            <Link to={`/watch?title=${encodeURIComponent(movie.title)}`} className="btn btn-primary"><span aria-hidden="true">▶</span> Play Now</Link>
            <button className={`btn btn-secondary list-button${saved ? ' added' : ''}`} type="button" data-title={movie.title} aria-pressed={saved} onClick={toggleSaved}>
              {saved ? '✓ In My List' : '+ My List'}
            </button>
          </div>
          <div className="details-information">
            <p><strong>Director:</strong> {movie.director || 'Not listed'}</p>
            <p><strong>Cast:</strong> {movie.cast?.join(', ') || 'Not listed'}</p>
            <p><strong>Genres:</strong> {movie.genres?.join(', ') || 'Not listed'}</p>
            <p><strong>Audio / Subtitles:</strong> English [Original], Hindi, Spanish, French</p>
          </div>
        </section>
        <MovieRow title="More Like This" movies={recommendations} />
      </main>
      <Footer />
    </>
  );
}
