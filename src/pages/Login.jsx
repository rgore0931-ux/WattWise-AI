
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import './Login.css'

function Login() {
  const [loginMethod, setLoginMethod] = useState('email')
  const navigate = useNavigate()

  const handleDemoLogin = (event) => {
    event.preventDefault()
    navigate('/profiles')
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <h1>WattWise AI</h1>

        {/* Back to Home button */}
        <Link to="/" className="back-home-button">
          ← Back to Home
        </Link>

        <h2>Welcome Back!</h2>

        <p>Your Personal Energy Intelligence Platform</p>
        <div className="login-demo-note" role="note">
          Demo access only. Credentials are not checked and no account is authenticated. Do not enter a real password.
        </div>

        {/* Login Method Tabs */}
        <div className="login-tabs">
          <button
            type="button"
            aria-pressed={loginMethod === 'email'}
            onClick={() => setLoginMethod('email')}
          >
            Email Login
          </button>

          <button
            type="button"
            aria-pressed={loginMethod === 'mobile'}
            onClick={() => setLoginMethod('mobile')}
          >
            Mobile OTP
          </button>
        </div>

        {/* Email Login */}
        {loginMethod === 'email' ? (
          <form className="login-form" onSubmit={handleDemoLogin}>

            <input
              type="email"
              aria-label="Email address"
              placeholder="Enter your email"
              required
            />

            <input
              type="password"
              aria-label="Password"
              placeholder="Enter your password"
              required
            />

            <button type="submit">
              Continue in Demo Mode
            </button>

          </form>
        ) : (
          /* Mobile OTP Login */
          <div className="login-form">

            <input type="tel" aria-label="Mobile number" placeholder="Enter your mobile number" disabled />
            <button type="button" disabled>
              OTP service unavailable
            </button>
            <span className="login-demo-note">Mobile OTP needs a connected authentication service.</span>

          </div>
        )}

        <p>
          Don't have an account? <Link to="/register">Register</Link>
        </p>

      </div>
    </div>
  )
}

export default Login
