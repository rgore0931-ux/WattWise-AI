
import { Link } from 'react-router-dom'
import { useState } from 'react'
import './Register.css'

function Register() {
  const [message, setMessage] = useState('')

  const handleRegister = (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const password = form.elements.password.value
    const confirmPassword = form.elements.confirmPassword.value
    if (password !== confirmPassword) {
      setMessage('The passwords do not match.')
      return
    }
    setMessage('The details are valid for this demo, but no account was created because account services are not connected.')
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
          Preview the registration flow. Do not enter a real password; account services are not connected.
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
            name="password"
            placeholder="Create a password"
            minLength="8"
            required
          />

          <label>Confirm Password</label>
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm your password"
            minLength="8"
            required
          />

          <label className="terms-label">
            <input type="checkbox" required />
            I agree to the Terms and Conditions.
          </label>

          <button type="submit">
            Check Details
          </button>

          {message && <p className="register-message" role="status">{message}</p>}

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
