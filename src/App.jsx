import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import catalogueFallback from './data/catalogueFallback.json';
import Home from './pages/Home';
import BrowsePage from './pages/BrowsePage';
import MyList from './pages/MyList';
import Details from './pages/Details';
import Watch from './pages/Watch';
import Login from './pages/Login';
import Signup from './pages/Signup';
import NotFound from './pages/NotFound';

function loadCatalogue() {
  // Promise-based loading lets the app use the public JSON file, then fall back
  // to the bundled catalogue if the request fails (offline / file missing).
  return new Promise((resolve, reject) => {
    fetch('/data/catalogue.json')
      .then((response) => {
        if (!response.ok) throw new Error(`Catalogue request failed (${response.status}).`);
        return response.json();
      })
      .then((data) => {
        if (!data?.movies || !data?.collections) throw new Error('Catalogue data is incomplete.');
        resolve(data);
      })
      .catch(reject);
  });
}

export default function App() {
  const [catalogue, setCatalogue] = useState(null);
  const [catalogueError, setCatalogueError] = useState('');

  useEffect(() => {
    let isMounted = true;
    loadCatalogue()
      .then((data) => {
        if (isMounted) setCatalogue(data);
      })
      .catch((error) => {
        console.warn('CineFlix is using its bundled catalogue fallback:', error);
        if (isMounted) {
          setCatalogue(catalogueFallback);
          setCatalogueError('The online catalogue could not be loaded. A bundled copy is being used instead.');
        }
      });

    return () => { isMounted = false; };
  }, []);

  if (!catalogue) {
    return (
      <main className="app-loading" aria-live="polite">
        <div className="loader-content">
          <div className="loader-name">CINEFLIX</div>
          <div className="loader-bar"><div className="loader-progress" /></div>
          <p>Loading your catalogue…</p>
        </div>
      </main>
    );
  }

  return (
    <>
      {catalogueError && <div className="catalogue-fallback-notice" role="status">{catalogueError}</div>}
      <Routes>
        <Route path="/" element={<Home catalogue={catalogue} />} />
        <Route path="/movies" element={<BrowsePage catalogue={catalogue} kind="movies" />} />
        <Route path="/tv-shows" element={<BrowsePage catalogue={catalogue} kind="tv" />} />
        <Route path="/new-popular" element={<BrowsePage catalogue={catalogue} kind="popular" />} />
        <Route path="/my-list" element={<MyList catalogue={catalogue} />} />
        <Route path="/details" element={<Details catalogue={catalogue} />} />
        <Route path="/watch" element={<Watch catalogue={catalogue} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
