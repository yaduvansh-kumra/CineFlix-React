import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="primary-footer">
      <div className="footer-links">
        <div className="footer-col">
          <h3>Browse</h3>
          <ul>
            <li><Link to="/movies">Movies</Link></li>
            <li><Link to="/tv-shows">TV Shows</Link></li>
            <li><Link to="/new-popular">New &amp; Popular</Link></li>
            <li><Link to="/my-list">My List</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h3>Help &amp; Account</h3>
          <ul>
            <li><Link to="/login">Sign In</Link></li>
            <li><a href="mailto:support@cineflix.example">Help Centre</a></li>
            <li><a href="#supported-devices">Supported Devices</a></li>
          </ul>
        </div>
        <div className="footer-col">
          <h3>Audio &amp; Subtitles</h3>
          <ul>
            <li><a href="#media-center">Media Center</a></li>
            <li><a href="#terms">Terms of Use</a></li>
          </ul>
        </div>
        <div className="footer-col">
          <h3>Legal</h3>
          <ul>
            <li><a href="#privacy">Privacy Policy</a></li>
            <li><a href="#cookies">Cookie Preferences</a></li>
          </ul>
        </div>
      </div>
      <div className="tmdb-credits" aria-label="TMDB attribution">
        <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer" className="tmdb-wordmark">TMDB</a>
        <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      </div>
      <p className="copyright">&copy; 2026 CineFlix Demo. All rights reserved.</p>
    </footer>
  );
}
