import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import ImageWithFallback from './ImageWithFallback';
import { updateSavedTmdbMetadata } from '../services/tmdbStorage';

export default function MovieCard({ movie, compact = false }) {
  const { myList, toggleMyList } = useApp();
  const title = movie.title;
  const saved = myList.includes(title);
  const detailsLink = movie.tmdbId
    ? `/details?tmdbId=${encodeURIComponent(movie.tmdbId)}&title=${encodeURIComponent(title)}`
    : `/details?title=${encodeURIComponent(title)}`;

  const handleToggle = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const succeeded = toggleMyList(title);
    if (succeeded && movie.tmdbId) updateSavedTmdbMetadata(movie, !saved);
    if (!succeeded) {
      window.alert('CineFlix could not update My List. Please check that Local Storage is enabled.');
    }
  };

  return (
    <article className="media-card" data-title={title} data-category={`${movie.category || ''} ${(movie.genres || []).join(' ')}`.toLowerCase()}>
      <Link to={detailsLink} className="media-link" aria-label={`View details for ${title}`}>
        <figure className="media-poster">
          {movie.rating && <span className="media-badge-top">{movie.rating}</span>}
          <ImageWithFallback src={movie.poster} alt={`${title} poster`} />
        </figure>
      </Link>
      <div className="media-info">
        <Link to={detailsLink} className="media-title-link">
          <h3 className="media-title">{title}</h3>
        </Link>
        <div className="media-meta">
          {movie.match && <span className="match-score">{movie.match}</span>}
          {movie.age && <span className="age-rating">{movie.age}</span>}
          {movie.quality && <span className="hd-badge">{movie.quality}</span>}
        </div>
        {movie.genres?.length > 0 && (
          <ul className="genre-tags">
            {movie.genres.slice(0, compact ? 2 : 3).map((genre) => <li key={genre}>{genre}</li>)}
          </ul>
        )}
        <div className="card-quick-actions">
          <Link to={`/watch?title=${encodeURIComponent(title)}`} className="btn-card-play">▶ Play</Link>
          <button
            className={`btn-card-list${saved ? ' added' : ''}`}
            type="button"
            aria-pressed={saved}
            aria-label={saved ? `Remove ${title} from My List` : `Add ${title} to My List`}
            onClick={handleToggle}
          >{saved ? '✓' : '+'}</button>
        </div>
      </div>
    </article>
  );
}
