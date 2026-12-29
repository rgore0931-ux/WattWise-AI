
import { Link } from 'react-router-dom'
import './Register.css'

function Register() {
  const handleRegister = (event) => {
    event.preventDefault()
    alert('Registration form is ready. Account creation will be connected to the backend later.')
  }

  return (
    <div className="register-page">
      <div className="register-card">

        <h1>WattWise <span>AI</span></h1>

        <p className="register-tagline">
          Your Personal Energy Intelligence Platform
        </p>

        <h2>Create Your Account</h2>

        <p className="register-description">
          Join WattWise AI and start managing your energy smarter.
        </p>

        <form className="register-form" onSubmit={handleRegister}>

          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            required
          />

          <label>Mobile Number</label>
          <input
            type="tel"
            placeholder="Enter your mobile number"
            required
          />

          <label>Create Password</label>
          <input
            type="password"
            placeholder="Create a password"
            minLength="8"
            required
          />

          <label>Confirm Password</label>
          <input
            type="password"
            placeholder="Confirm your password"
            minLength="8"
            required
          />

          <label className="terms-label">
            <input type="checkbox" required />
            I agree to the Terms and Conditions.
          </label>

          <button type="submit">
            Create Account
          </button>

        </form>

        <p className="login-redirect">
          Already have an account? <Link to="/login">Login</Link>
        </p>

        <Link to="/" className="register-back-home">
          ← Back to Home
        </Link>

      </div>
    </div>
  )
}

export default Register
