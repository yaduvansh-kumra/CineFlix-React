import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MovieCard from '../components/MovieCard';
import SearchEmpty from '../components/SearchEmpty';
import ImageWithFallback from '../components/ImageWithFallback';
import { getSavedTmdbMetadata } from '../services/tmdbStorage';

const EXTRA_SAVED_MOVIE = {
  title: 'Paper Moons', year: '2024', match: '88% Match', rating: '', age: 'U', quality: 'HD',
  genres: ['Romance', 'Drama'], category: 'romance drama',
  poster: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80',
};

export default function MyList({ catalogue }) {
  const { myList, searchQuery } = useApp();
  const query = searchQuery.trim().toLowerCase();
  const savedMovies = useMemo(() => {
    const tmdbMetadata = getSavedTmdbMetadata();
    return myList.map((title) => {
    const baseMovie = tmdbMetadata[title] || catalogue.movies[title] || (title === EXTRA_SAVED_MOVIE.title ? EXTRA_SAVED_MOVIE : null);
    if (baseMovie) return { ...baseMovie, title };
    // Keep legacy saved title strings visible even if their catalogue entry was removed.
    return {
      title,
      year: '2024',
      match: '95% Match',
      rating: '',
      age: 'U/A 13+',
      quality: 'HD',
      genres: ['Saved title'],
      category: 'saved title',
      poster: '/assets/images/fallback-poster.svg',
    };
    });
  }, [catalogue, myList]);

  const filteredMovies = savedMovies.filter((movie) => {
    if (!query) return true;
    return `${movie.title} ${(movie.category || '')} ${(movie.genres || []).join(' ')}`.toLowerCase().includes(query);
  });
  const continueWatching = catalogue.collections.continueWatching.filter((item) => {
    if (!query) return true;
    return `${item.title} ${item.caption}`.toLowerCase().includes(query);
  });

  return (
    <>
      <Header active="/my-list" />
      <main className="browse-page">
        <section className="media-section" aria-labelledby="continue-title">
          <div className="section-heading"><h2 id="continue-title" className="section-title">Continue Watching</h2></div>
          <div className="scroller-wrapper">
            <div className="media-scroller">
              {continueWatching.map((item) => (
                <Link key={item.title} to={`/watch?title=${encodeURIComponent(item.title)}`} className="landscape-card" data-title={item.title}>
                  <div className="landscape-poster">
                    <ImageWithFallback src={item.poster} alt={`${item.title} still`} />
                    <div className="progress-track"><span style={{ width: item.progress }} /></div>
                  </div>
                  <div className="landscape-content"><h3>{item.title}</h3><p>{item.caption}</p></div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="browse-hero list-hero">
          <p className="hero-kicker">YOUR PERSONAL COLLECTION</p>
          <h1>My List</h1>
          <p>Keep your favourite movies and shows in one place. Your saved titles stay in this browser.</p>
        </section>

        <SearchEmpty visible={Boolean(query) && filteredMovies.length === 0 && continueWatching.length === 0}>
          No saved titles or continuing videos match your search.
        </SearchEmpty>

        <section className="media-section browse-grid-section" aria-labelledby="saved-titles-title">
          <div className="section-heading">
            <h2 id="saved-titles-title" className="section-title">Saved Titles</h2>
            <span className="saved-title-count" aria-live="polite">{myList.length} {myList.length === 1 ? 'title' : 'titles'} saved</span>
          </div>
          {filteredMovies.length > 0 ? (
            <div className="movie-grid">
              {filteredMovies.map((movie) => <MovieCard key={movie.title} movie={movie} />)}
            </div>
          ) : myList.length === 0 ? (
            <div className="my-list-empty" role="status">
              <h3>Your list is waiting</h3>
              <p>You haven't saved any titles yet. Browse CineFlix and use the + button on a movie or show to add it here.</p>
              <Link to="/movies" className="btn btn-primary">Explore Movies</Link>
            </div>
          ) : (
            <div className="my-list-empty" role="status"><h3>No saved titles match</h3><p>Try another search term to find something in your list.</p></div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
