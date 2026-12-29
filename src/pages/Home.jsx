import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <div className="home-page">
      <nav className="navbar">
        <h2>
          WattWise <span>AI</span>
        </h2>

        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
        </div>

        <Link to="/login" className="login-button">
          Login
        </Link>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <p className="hero-tagline">
            YOUR PERSONAL ENERGY INTELLIGENCE PLATFORM
          </p>

          <h1>
            Intelligence That
            <span> Powers Your World.</span>
          </h1>

          <p className="hero-description">
            Understand energy. Optimize consumption. Build a smarter,
            sustainable future.
          </p>

          <Link to="/login" className="get-started-button">
            Get Started
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
