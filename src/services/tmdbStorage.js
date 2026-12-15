const STORAGE_KEY = 'cineflix_tmdb_saved_metadata';

function readSavedMetadata() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function updateSavedTmdbMetadata(movie, shouldSave) {
  if (!movie?.tmdbId || !movie?.title) return;

  const metadata = readSavedMetadata();
  if (shouldSave) metadata[movie.title] = movie;
  else delete metadata[movie.title];

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(metadata));
  } catch (error) {
    console.warn('CineFlix could not save TMDB metadata for My List:', error);
  }
}

export function getSavedTmdbMetadata() {
  return readSavedMetadata();
}
