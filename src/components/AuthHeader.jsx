import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function AuthHeader() {
  const { theme, toggleTheme } = useApp();
  return (
    <header className="login-header">
      <Link to="/" className="brand-logo" aria-label="Return to CineFlix home">CINEFLIX</Link>
      <div className="header-right">
        <button id="theme-toggle" className="icon-button theme-button" type="button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={toggleTheme}>☼</button>
      </div>
    </header>
  );
}
