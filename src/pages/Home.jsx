import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MovieRow from '../components/MovieRow';
import SearchEmpty from '../components/SearchEmpty';
import ImageWithFallback from '../components/ImageWithFallback';
import TmdbPopularSection from '../components/TmdbPopularSection';

function matchesQuery(movie, query) {
  if (!query) return true;
  const searchable = `${movie.title || ''} ${movie.category || ''} ${(movie.genres || []).join(' ')}`.toLowerCase();
  return searchable.includes(query);
}

export default function Home({ catalogue }) {
  const { searchQuery } = useApp();
  const query = searchQuery.trim().toLowerCase();
  const movies = catalogue.movies;
  const trending = useMemo(
    () => catalogue.collections.trending.filter((item) => matchesQuery({ ...movies[item.title], ...item }, query)),
    [catalogue, query],
  );
  const sections = useMemo(
    () => catalogue.collections.homeSections.map((section) => ({
      ...section,
      cards: section.cards.filter((item) => matchesQuery(item, query)),
    })),
    [catalogue, query],
  );
  const resultCount = trending.length + sections.reduce((total, section) => total + section.cards.length, 0);
  const featured = movies.Interstellar;

  return (
    <>
      <Header active="/" />
      <main>
        <section className="hero" aria-label="Featured movie: Interstellar">
          <div className="hero-bg">
            <ImageWithFallback src={featured.backdrop} alt="Deep space galaxy and nebulae" hero />
            <div className="hero-vignette" />
          </div>
          <div className="hero-content">
            <p className="hero-kicker">★ CineFlix Original Spotlight</p>
            <h1 className="hero-title">INTERSTELLAR</h1>
            <div className="hero-meta">
              <span className="match-score">{featured.match}</span>
              <span className="rating-badge">{featured.rating}</span>
              <span>{featured.year}</span>
              <span className="age-rating">{featured.age}</span>
              <span>{featured.duration}</span>
              <span className="hd-badge">{featured.quality} Ultra HD</span>
            </div>
            <p className="hero-description">
              As Earth becomes uninhabitable, a former NASA pilot joins a courageous mission through a newly discovered wormhole in space to secure humanity's survival among the stars.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary" to={`/watch?title=${encodeURIComponent(featured.title)}`}><span aria-hidden="true">▶</span> Play Now</Link>
              <Link className="btn btn-secondary" to={`/details?title=${encodeURIComponent(featured.title)}`}><span aria-hidden="true">ⓘ</span> More Info</Link>
            </div>
          </div>
        </section>

        <TmdbPopularSection />

        <SearchEmpty visible={Boolean(query) && resultCount === 0} />
        {trending.length > 0 && <MovieRow title="Top 10 Trending in CineFlix" movies={trending} seeAll="/new-popular" variant="trending" />}
        {sections.map((section) => (
          <MovieRow key={section.title} title={section.title} movies={section.cards} seeAll={section.seeAll === 'pages/movies.html' ? '/movies' : '/tv-shows'} />
        ))}
      </main>
      <Footer />
    </>
  );
}
