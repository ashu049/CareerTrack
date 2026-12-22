
import { useState } from 'react'
import axios from 'axios'
import './Auth.css'

const API_URL = 'https://careertrack-api-57uc.onrender.com/api/auth'

function Auth({ onAuthSuccess }) {
  const [isSignup, setIsSignup] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setLoading(true)

    const endpoint = isSignup ? '/signup' : '/login'
    const requestURL = `${API_URL}${endpoint}`

    console.log('Sending request:', requestURL)

    try {
      const response = await axios.post(
        requestURL,
        isSignup
          ? { name, email, password }
          : { email, password }
      )

      console.log('Server Response:', response.data)

      onAuthSuccess(response.data)

    } catch (err) {
      console.error('Authentication Error:', err)

      const failedURL = err.config?.url || 'Unknown URL'
      const status = err.response?.status || 'Network Error'
      const message =
        err.response?.data?.message || err.message

      setError(
        `URL: ${failedURL} | Status: ${status} | Error: ${message}`
      )

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">

        <h1>CareerTrack</h1>

        <p className="auth-subtitle">
          Manage your career journey in one place.
        </p>

        <h2>
          {isSignup ? 'Create Account' : 'Welcome Back'}
        </h2>

        <p className="auth-description">
          {isSignup
            ? 'Create an account to get started.'
            : 'Login to access your applications.'}
        </p>

        {error && (
          <p className="auth-error">{error}</p>
        )}

        <form onSubmit={handleSubmit}>

          {isSignup && (
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password (minimum 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />

          <button type="submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : isSignup
                ? 'Create Account'
                : 'Login'}
          </button>

        </form>

        <p className="auth-switch">
          {isSignup
            ? 'Already have an account?'
            : "Don't have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsSignup(!isSignup)
              setError('')
            }}
          >
            {isSignup ? 'Login' : 'Sign Up'}
          </button>
        </p>

      </div>
    </div>
  )
}

export default Auth
