import { useState } from 'react'
import './LoginPage.css'

function validate(values) {
  const errors = {}

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!values.password) {
    errors.password = 'Please enter your password.'
  }

  return errors
}

function LoginPage() {
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [status, setStatus] = useState('idle')
  const [formError, setFormError] = useState('')
  const [oauthMessage, setOauthMessage] = useState('')

  function handleChange(event) {
    const { name, value } = event.target
    const nextValues = { ...values, [name]: value }
    setValues(nextValues)
    setFormError('')

    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: validate(nextValues)[name] }))
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    setFormError('')

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setStatus('loading')
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000'}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: values.email.trim(), password: values.password }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Login failed.')
      }

      localStorage.setItem('coderoom_token', data.token)
      setStatus('success')
      window.location.hash = '#dashboard'
    } catch (error) {
      setStatus('error')
      setFormError(error.message)
    }
  }

  function handleGoogleLogin() {
    setOauthMessage('')
    const googleOAuthUrl = import.meta.env.VITE_GOOGLE_OAUTH_URL

    if (!googleOAuthUrl) {
      setOauthMessage('Google authentication is not configured yet.')
      return
    }

    window.location.assign(googleOAuthUrl)
  }

  return (
    <main className="login-page">
      <section className="login-panel" aria-labelledby="login-heading">
        <div className="login-copy">
          <span className="section-kicker">Welcome back</span>
          <h1 id="login-heading">Return to<br />your room.</h1>
          <p>Pick up where your team left off and keep building together.</p>
          <ul>
            <li>Shared workspaces</li>
            <li>Live collaboration</li>
            <li>AI-assisted debugging</li>
          </ul>
        </div>

        <div className="login-form-wrap">
          <h2>Log in</h2>
          <p className="login-subtitle">Enter your CodeRoom credentials.</p>

          {formError && (
            <div className="login-error" role="alert">
              {formError}
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={handleChange}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'login-email-error' : undefined}
                placeholder="you@example.com"
              />
              {errors.email && <span className="field-error" id="login-email-error">{errors.email}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="login-password">Password</label>
              <div className="password-input">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={values.password}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'login-password-error' : undefined}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={`${showPassword ? 'Hide' : 'Show'} password`}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && <span className="field-error" id="login-password-error">{errors.password}</span>}
            </div>

            <button className="login-submit" type="submit" disabled={status === 'loading'}>
              {status === 'loading' ? (
                <>
                  <span className="loading-spinner" aria-hidden="true" />
                  Logging in…
                </>
              ) : 'Login'}
            </button>
          </form>

          <div className="login-divider" aria-hidden="true">
            <span>OR</span>
          </div>

          <button className="google-login" type="button" onClick={handleGoogleLogin}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M21.6 12.2c0-.71-.06-1.4-.18-2.07H12v3.91h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.89-1.74 2.98-4.31 2.98-7.37Z" />
              <path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.63-2.43l-3.24-2.51c-.9.61-2.05.97-3.39.97-2.61 0-4.82-1.76-5.61-4.13H3.04v2.59A10 10 0 0 0 12 22Z" />
              <path fill="#FBBC05" d="M6.39 13.9A6 6 0 0 1 6.08 12c0-.66.11-1.3.31-1.9V7.51H3.04A10 10 0 0 0 2 12c0 1.61.38 3.14 1.04 4.49l3.35-2.59Z" />
              <path fill="#EA4335" d="M12 6.97c1.47 0 2.79.51 3.82 1.5l2.86-2.86A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.96 5.51l3.35 2.59C7.18 8.73 9.39 6.97 12 6.97Z" />
            </svg>
            <span>Continue with Google</span>
          </button>

          {oauthMessage && (
            <div className="oauth-message" role="alert">
              {oauthMessage}
            </div>
          )}

          <p className="register-prompt">
            New to CodeRoom? <a href="#register">Create an account</a>
          </p>
        </div>
      </section>
    </main>
  )
}

export default LoginPage
