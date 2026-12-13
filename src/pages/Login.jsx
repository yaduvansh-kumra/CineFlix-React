import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthHeader from '../components/AuthHeader';
import { useApp } from '../context/AppContext';

export default function Login() {
  const { signIn } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [messageType, setMessageType] = useState('error');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setIsSubmitting(true);
    try {
      await signIn({ email, password, remember });
      setMessageType('success');
      setMessage('Signed in successfully. Redirecting…');
      navigate('/', { replace: true });
    } catch (error) {
      setMessageType('error');
      setMessage(error.message || 'Could not sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <AuthHeader />
      <main className="login-container">
        <form className="login-card" onSubmit={handleSubmit}>
          <h1>Sign In</h1>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="Enter your email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <button className="login-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Signing In…' : 'Sign In'}
          </button>
          <p className={`form-message ${messageType}`} aria-live="polite">{message}</p>
          <div className="login-options">
            <label>
              <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
              Remember me
            </label>
            <span className="login-help-text">Demo account</span>
          </div>
          <p className="signup-text">New to CineFlix? <Link to="/signup">Sign up now.</Link></p>
          <p className="login-note">Academic frontend demo only. Accounts are stored in this browser and are not protected by a server.</p>
        </form>
      </main>
    </div>
  );
}
