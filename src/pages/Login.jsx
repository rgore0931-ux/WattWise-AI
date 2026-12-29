
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import './Login.css'

function Login() {
  const [loginMethod, setLoginMethod] = useState('email')
  const navigate = useNavigate()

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

        {/* Login Method Tabs */}
        <div className="login-tabs">
          <button
            onClick={() => setLoginMethod('email')}
          >
            Email Login
          </button>

          <button
            onClick={() => setLoginMethod('mobile')}
          >
            Mobile OTP
          </button>
        </div>

        {/* Email Login */}
        {loginMethod === 'email' ? (
          <div className="login-form">

            <input
              type="email"
              placeholder="Enter your email"
            />

            <input
              type="password"
              placeholder="Enter your password"
            />

            <button onClick={() => navigate('/profiles')}>
              Login
            </button>

          </div>
        ) : (
          /* Mobile OTP Login */
          <div className="login-form">

            <input
              type="tel"
              placeholder="Enter your mobile number"
            />

            <button>
              Send OTP
            </button>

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
