import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthHeader from '../components/AuthHeader';
import { useApp } from '../context/AppContext';

export default function Signup() {
  const { signUp } = useApp();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [messageType, setMessageType] = useState('error');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setIsSubmitting(true);
    try {
      await signUp({ username, email, password });
      setMessageType('success');
      setMessage('Account created successfully. Redirecting…');
      navigate('/', { replace: true });
    } catch (error) {
      setMessageType('error');
      setMessage(error.message || 'Could not create the account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <AuthHeader />
      <main className="login-container">
        <form className="login-card" onSubmit={handleSubmit}>
          <h1>Sign Up</h1>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            type="text"
            placeholder="Choose a username"
            autoComplete="username"
            minLength={2}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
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
            placeholder="Create a password (6+ characters)"
            autoComplete="new-password"
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <button className="login-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating Account…' : 'Sign Up'}
          </button>
          <p className={`form-message ${messageType}`} aria-live="polite">{message}</p>
          <p className="signup-text">Already have an account? <Link to="/login">Sign In.</Link></p>
          <p className="login-note">Academic frontend demo only. Account records are kept in this browser's Local Storage and can be cleared by the user.</p>
        </form>
      </main>
    </div>
  );
}
