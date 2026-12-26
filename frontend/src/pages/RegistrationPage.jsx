import { useState } from 'react'
import './RegistrationPage.css'

const initialValues = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
}

function validate(values) {
  const errors = {}

  if (!values.fullName.trim()) {
    errors.fullName = 'Please enter your full name.'
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Your name must be at least 2 characters.'
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!values.password) {
    errors.password = 'Please create a password.'
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.'
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.'
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}

function RegistrationPage() {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    const nextValues = { ...values, [name]: value }
    setValues(nextValues)
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: validate(nextValues)[name] }))
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    setApiError('')
    setSubmitted(false)

    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000'}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          password: values.password,
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.')
      }

      localStorage.setItem('coderoom_token', data.token)
      setSubmitted(true)
    } catch (error) {
      setApiError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="registration-page">
      <section className="registration-panel" aria-labelledby="registration-heading">
        <div className="registration-copy">
          <span className="section-kicker">Create your account</span>
          <h1 id="registration-heading">Build better,<br />together.</h1>
          <p>Create your CodeRoom and start coding with your team in real time.</p>
          <ul>
            <li>Shared workspaces</li>
            <li>Live collaboration</li>
            <li>AI-assisted debugging</li>
          </ul>
        </div>

        <div className="registration-form-wrap">
          <h2>Create account</h2>
          <p className="registration-subtitle">Enter your details to get started.</p>

          {submitted && (
            <div className="registration-success" role="status">
              Account created successfully.
            </div>
          )}

          {apiError && (
            <div className="registration-error" role="alert">{apiError}</div>
          )}

          <form className="registration-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="fullName">Full name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                value={values.fullName}
                onChange={handleChange}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                placeholder="Ada Lovelace"
              />
              {errors.fullName && <span className="field-error" id="fullName-error">{errors.fullName}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={handleChange}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
                placeholder="you@example.com"
              />
              {errors.email && <span className="field-error" id="email-error">{errors.email}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="password">Password</label>
              <div className="password-input">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={values.password}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  placeholder="At least 8 characters"
                />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={`${showPassword ? 'Hide' : 'Show'} password`}>
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && <span className="field-error" id="password-error">{errors.password}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="confirmPassword">Confirm password</label>
              <div className="password-input">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={values.confirmPassword}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
                  placeholder="Re-enter your password"
                />
                <button type="button" onClick={() => setShowConfirmPassword((visible) => !visible)} aria-label={`${showConfirmPassword ? 'Hide' : 'Show'} confirmed password`}>
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.confirmPassword && <span className="field-error" id="confirmPassword-error">{errors.confirmPassword}</span>}
            </div>

            <button className="register-button" type="submit" disabled={submitting}>
              {submitting ? 'Creating account…' : 'Register'}
            </button>
          </form>

          <p className="login-prompt">
            Already have an account? <a href="#login">Log in</a>
          </p>
        </div>
      </section>
    </main>
  )
}

export default RegistrationPage
