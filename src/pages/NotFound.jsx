import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function NotFound() {
  return (
    <>
      <Header showSearch={false} />
      <main className="browse-page">
        <section className="browse-hero">
          <p className="hero-kicker">404 — PAGE NOT FOUND</p>
          <h1>This page wandered off</h1>
          <p>The page you're looking for doesn't exist. Head back to CineFlix and keep watching.</p>
          <Link to="/" className="btn btn-primary">Back to Home</Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
