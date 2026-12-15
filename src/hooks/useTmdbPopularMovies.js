import { useCallback, useEffect, useState } from 'react';
import { getPopularMovies, retryPopularMovies } from '../services/tmdb';

export default function useTmdbPopularMovies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryVersion, setRetryVersion] = useState(0);

  useEffect(() => {
    let isActive = true;
    setLoading(true);
    setError('');

    const request = retryVersion === 0
      ? getPopularMovies()
      : retryPopularMovies();

    request
      .then((results) => {
        if (isActive) setMovies(results);
      })
      .catch((requestError) => {
        if (isActive) {
          setMovies([]);
          setError(requestError.message || 'Unable to load popular movies from TMDB.');
        }
      })
      .finally(() => {
        if (isActive) setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [retryVersion]);

  const retry = useCallback(() => {
    setRetryVersion((version) => version + 1);
  }, []);

  return { movies, loading, error, retry };
}
