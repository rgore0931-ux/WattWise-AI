
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  const [backendStatus, setBackendStatus] = useState("Checking...");

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/health");

        if (!response.ok) {
          throw new Error("Backend connection failed");
        }

        const data = await response.json();

        setBackendStatus(
          data.success ? "Connected" : "Offline"
        );
      } catch (error) {
        setBackendStatus("Offline");
        console.error("Backend connection error:", error);
      }
    };

    checkBackend();
  }, []);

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

          <p style={{ marginBottom: "15px", fontSize: "13px" }}>
            Backend Status:{" "}
            <span
              style={{
                color:
                  backendStatus === "Connected"
                    ? "#22c55e"
                    : backendStatus === "Offline"
                    ? "#ef4444"
                    : "#facc15",
                fontWeight: "bold",
              }}
            >
              ● {backendStatus}
            </span>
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

      <section className="home-info-section" id="about">
        <p className="home-section-label">ABOUT WATTWISE AI</p>
        <h2>Energy decisions start with a clearer picture.</h2>
        <p>
          WattWise AI brings household, farm, business, hospital and
          organization energy estimates into focused workspaces. Add
          equipment and schedules to understand modeled use and costs.
        </p>
      </section>

      <section className="home-info-section home-features" id="features">
        <p className="home-section-label">WHAT YOU CAN DO</p>
        <h2>Useful tools for everyday energy planning.</h2>

        <div className="home-feature-grid">
          <article>
            <span>▥</span>
            <h3>Estimate consumption</h3>
            <p>
              Use equipment power and operating hours to model daily,
              monthly and yearly energy use.
            </p>
          </article>

          <article>
            <span>₹</span>
            <h3>Plan energy costs</h3>
            <p>
              Set an assumed tariff to estimate energy charges and
              compare the estimate with a bill.
            </p>
          </article>

          <article>
            <span>▦</span>
            <h3>Organize your usage</h3>
            <p>
              Manage appliances, equipment, buildings or departments
              in a workspace suited to your profile.
            </p>
          </article>
        </div>
      </section>

      <section className="home-info-section home-how" id="how-it-works">
        <p className="home-section-label">HOW IT WORKS</p>
        <h2>Start with the information you have.</h2>

        <ol>
          <li>
            <strong>Choose a profile</strong>
            <span>
              Select the workspace that best matches your energy use.
            </span>
          </li>

          <li>
            <strong>Add equipment details</strong>
            <span>
              Enter rated power, quantity and typical operating time.
            </span>
          </li>

          <li>
            <strong>Review estimates</strong>
            <span>
              Use the results for planning and compare them with actual
              bills or meter readings.
            </span>
          </li>
        </ol>

        <p className="home-demo-note">
          The current app is a front-end demo. Estimates are not live
          meter readings, and login or verification is not connected
          to an account service.
        </p>
      </section>
    </div>
  );
}

export default Home;
