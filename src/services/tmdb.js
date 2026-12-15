const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';
const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const POSTER_FALLBACK = '/assets/images/fallback-poster.svg';
const BACKDROP_FALLBACK = '/assets/images/hero-fallback.svg';

// Cache the batch request so React StrictMode and route revisits do not
// create duplicate popular-movie requests during the same app session.
let popularMoviesPromise = null;
const movieDetailsPromises = new Map();

function getImageUrl(path, size, fallback) {
  return path ? `${TMDB_IMAGE_BASE_URL}/${size}${path}` : fallback;
}

async function tmdbRequest(path) {
  if (!TMDB_API_KEY) {
    throw new Error('TMDB API key is missing. Add VITE_TMDB_API_KEY to your .env.local file.');
  }

  const url = new URL(`${TMDB_BASE_URL}${path}`);
  url.searchParams.set('api_key', TMDB_API_KEY);
  url.searchParams.set('language', 'en-US');

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    let message = `TMDB request failed (${response.status}).`;
    try {
      const errorBody = await response.json();
      if (errorBody?.status_message) message = errorBody.status_message;
    } catch {
      // Keep the HTTP status message when the response is not JSON.
    }
    throw new Error(message);
  }

  return response.json();
}

function normalizeMovie(movie) {
  const voteAverage = Number(movie.vote_average);
  const rating = Number.isFinite(voteAverage) && voteAverage > 0
    ? `★ ${voteAverage.toFixed(1)}`
    : '';

  return {
    tmdbId: movie.id,
    title: movie.title || movie.original_title || 'Untitled movie',
    poster: getImageUrl(movie.poster_path, 'w500', POSTER_FALLBACK),
    backdrop: getImageUrl(movie.backdrop_path, 'w1280', BACKDROP_FALLBACK),
    rating,
    releaseYear: movie.release_date?.slice(0, 4) || '',
    year: movie.release_date?.slice(0, 4) || '',
    duration: Number.isFinite(movie.runtime) && movie.runtime > 0
      ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
      : '',
    director: movie.credits?.crew?.find((person) => person.job === 'Director')?.name || '',
    cast: Array.isArray(movie.credits?.cast)
      ? movie.credits.cast.slice(0, 5).map((person) => person.name).filter(Boolean)
      : [],
    description: movie.overview || '',
    genres: Array.isArray(movie.genres)
      ? movie.genres.map((genre) => genre.name).filter(Boolean)
      : [],
    category: 'movie',
  };
}

export function getPopularMovies() {
  if (!popularMoviesPromise) {
    popularMoviesPromise = tmdbRequest('/movie/popular?page=1')
      .then((data) => {
        if (!Array.isArray(data?.results)) {
          throw new Error('TMDB returned an unexpected popular-movies response.');
        }
        return data.results.map(normalizeMovie);
      })
      .catch((error) => {
        popularMoviesPromise = null;
        throw error;
      });
  }

  return popularMoviesPromise;
}

export function retryPopularMovies() {
  popularMoviesPromise = null;
  return getPopularMovies();
}

export function getMovieDetails(movieId) {
  const id = String(movieId || '');
  if (!/^\d+$/.test(id)) {
    return Promise.reject(new Error('The TMDB movie ID is invalid.'));
  }

  if (!movieDetailsPromises.has(id)) {
    const request = tmdbRequest(`/movie/${id}?append_to_response=credits`)
      .then((movie) => normalizeMovie(movie))
      .catch((error) => {
        movieDetailsPromises.delete(id);
        throw error;
      });
    movieDetailsPromises.set(id, request);
  }

  return movieDetailsPromises.get(id);
}
