import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MovieCard from '../components/MovieCard';
import SearchEmpty from '../components/SearchEmpty';

function matchesQuery(movie, query) {
  if (!query) return true;
  return `${movie.title || ''} ${movie.category || ''} ${(movie.genres || []).join(' ')}`.toLowerCase().includes(query);
}

export default function BrowsePage({ catalogue, kind }) {
  const { searchQuery } = useApp();
  const query = searchQuery.trim().toLowerCase();

  const config = {
    movies: {
      active: '/movies', title: 'FEATURE FILMS & MOVIES', kicker: 'CINEMATIC CATALOG',
      description: 'Explore critically acclaimed blockbusters, award-winning sci-fi epics, intense thrillers, and indie masterpieces.',
      sectionTitle: `All Movies (${catalogue.collections.movies.length} Titles)`,
      data: catalogue.collections.movies, empty: 'No movies found matching your search term.', heroClass: '',
    },
    tv: {
      active: '/tv-shows', title: 'TV SHOWS & SERIES', kicker: 'SERIES, SEASONS & STORIES',
      description: 'Discover gripping series, imaginative worlds, unforgettable characters, and stories worth staying in for.',
      sectionTitle: `Popular TV Shows (${catalogue.collections.tvShows.length} Titles)`,
      data: catalogue.collections.tvShows, empty: 'No TV shows found matching your search term.', heroClass: 'tv-hero',
    },
    popular: {
      active: '/new-popular', title: 'New & Popular', kicker: 'WHAT EVERYONE IS WATCHING',
      description: 'Explore the newest releases and the titles currently trending on CineFlix.',
      sectionTitle: 'Trending This Week',
      data: catalogue.collections.newPopular, empty: 'No titles found matching your search term.', heroClass: 'popular-hero',
    },
  }[kind];

  const filtered = useMemo(() => config.data.filter((movie) => matchesQuery(movie, query)), [config.data, query]);

  return (
    <>
      <Header active={config.active} />
      <main className="browse-page">
        <section className={`browse-hero ${config.heroClass}`}>
          <p className="hero-kicker">{config.kicker}</p>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </section>
        <SearchEmpty visible={Boolean(query) && filtered.length === 0}>
          {config.empty}
        </SearchEmpty>
        <section className="media-section browse-grid-section">
          <div className="section-heading">
            <h2 className="section-title">{config.sectionTitle}</h2>
          </div>
          <div className="movie-grid">
            {filtered.map((movie) => <MovieCard key={movie.title} movie={movie} />)}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
