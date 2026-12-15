import { useRef } from 'react';
import { Link } from 'react-router-dom';
import MovieCard from './MovieCard';
import ImageWithFallback from './ImageWithFallback';

export default function MovieRow({ title, movies, seeAll, variant = 'cards', compact = false }) {
  const scrollerRef = useRef(null);
  const scroll = (direction) => {
    scrollerRef.current?.scrollBy({ left: direction * Math.min(window.innerWidth * 0.65, 760), behavior: 'smooth' });
  };

  if (!movies?.length) return null;

  return (
    <section className="media-section" aria-label={title}>
      <div className="section-heading">
        <h2 className="section-title">{title}</h2>
        {seeAll && <Link to={seeAll} className="see-all">Explore All ›</Link>}
      </div>
      <div className="scroller-wrapper">
        <div className={`media-scroller${variant === 'trending' ? ' trending-scroller' : ''}`} ref={scrollerRef}>
          {variant === 'trending' ? movies.map((movie, index) => (
            <Link
              key={movie.title}
              className="trending-item"
              to={`/details?title=${encodeURIComponent(movie.title)}`}
              data-title={movie.title}
              aria-label={`Rank ${movie.rank || index + 1}: ${movie.title}`}
            >
              <span className={`rank${String(movie.rank || index + 1).length > 1 ? ' rank-10' : ''}`}>{movie.rank || index + 1}</span>
              <span className="poster-wrapper"><ImageWithFallback src={movie.poster} alt={`${movie.title} poster`} /></span>
            </Link>
          )) : movies.map((movie) => <MovieCard key={movie.tmdbId || movie.title} movie={movie} compact={compact} />)}
        </div>
        <button className="scroll-btn left" type="button" aria-label={`Scroll ${title} left`} onClick={() => scroll(-1)}>‹</button>
        <button className="scroll-btn right" type="button" aria-label={`Scroll ${title} right`} onClick={() => scroll(1)}>›</button>
      </div>
    </section>
  );
}
