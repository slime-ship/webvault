import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

// ─────────────────────────────────────────────
// PASSWORD RULES (mirrors backend validators)
// ─────────────────────────────────────────────
const PASSWORD_RULES = [
  { key: 'length',    label: 'At least 10 characters',   test: (p) => p.length >= 10 },
  { key: 'uppercase', label: 'One uppercase letter (A-Z)', test: (p) => /[A-Z]/.test(p) },
  { key: 'lowercase', label: 'One lowercase letter (a-z)', test: (p) => /[a-z]/.test(p) },
  { key: 'digit',     label: 'One number (0-9)',          test: (p) => /\d/.test(p) },
  { key: 'special',   label: 'One special character (!@#$...)', test: (p) => /[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/;`~]/.test(p) },
]

function Register() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'buyer',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // Live password rule evaluation
  const passwordChecks = PASSWORD_RULES.map((rule) => ({
    ...rule,
    passed: rule.test(formData.password),
  }))

  const passedCount = passwordChecks.filter((c) => c.passed).length
  const allPassed = passedCount === PASSWORD_RULES.length
  const hasTyped = formData.password.length > 0

  // Strength meter (0–5)
  const strengthPercent = (passedCount / PASSWORD_RULES.length) * 100
  const strengthColor =
    passedCount <= 2 ? 'bg-red-500' :
    passedCount === 3 ? 'bg-yellow-500' :
    passedCount === 4 ? 'bg-blue-500' :
    'bg-green-500'

  const strengthLabel =
    passedCount <= 2 ? 'Weak' :
    passedCount === 3 ? 'Fair' :
    passedCount === 4 ? 'Good' :
    'Strong'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    // Client-side guard
    if (!allPassed) {
      setError('Please meet all password requirements before continuing.')
      return
    }

    setLoading(true)

    try {
      await api.post('/auth/register/', formData)
      setSuccess('Registration successful! Redirecting to login...')
      setTimeout(() => {
        navigate('/login')
      }, 1500)
    } catch (err) {
      console.error('Registration error:', err)
      const backendError = err.response?.data

      if (backendError) {
        if (typeof backendError === 'object') {
          // Field-by-field formatting
          const messages = []
          for (const [field, errors] of Object.entries(backendError)) {
            const list = Array.isArray(errors) ? errors : [errors]
            messages.push(
              field === 'non_field_errors'
                ? list.join(' ')
                : `${field}: ${list.join(' ')}`
            )
          }
          setError(messages.join(' | '))
        } else {
          setError(String(backendError))
        }
      } else {
        setError('Unable to register. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8">
        <h1 className="text-3xl font-bold text-center">Create Account</h1>
        <p className="mt-2 text-center text-slate-400">
          Join WebVault as a buyer or seller.
        </p>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}
        {success && (
          <div className="mt-6 rounded-xl border border-green-500/20 bg-green-500/10 px-5 py-4">
            <p className="text-sm text-green-400">{success}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Username
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
            />
          </div>

          {/* Password */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={10}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
            />

            {/* Strength meter */}
            {hasTyped && (
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Strength</span>
                  <span
                    className={`font-medium ${
                      passedCount <= 2 ? 'text-red-400' :
                      passedCount === 3 ? 'text-yellow-400' :
                      passedCount === 4 ? 'text-blue-400' :
                      'text-green-400'
                    }`}
                  >
                    {strengthLabel}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${strengthColor}`}
                    style={{ width: `${strengthPercent}%` }}
                  />
                </div>
              </div>
            )}

            {/* Requirement checklist */}
            {hasTyped && (
              <ul className="mt-3 space-y-1.5">
                {passwordChecks.map((rule) => (
                  <li
                    key={rule.key}
                    className={`flex items-center gap-2 text-xs transition ${
                      rule.passed ? 'text-green-400' : 'text-slate-500'
                    }`}
                  >
                    <span className="w-4 text-center">
                      {rule.passed ? '✓' : '○'}
                    </span>
                    <span>{rule.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Role selection */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              I want to:
            </label>
            <div className="space-y-3">
              {[
                { value: 'buyer',  label: 'Buy websites (as a buyer)' },
                { value: 'seller', label: 'Sell websites (as a seller)' },
                { value: 'both',   label: 'Both – buy and sell' },
              ].map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-center gap-3 text-sm text-slate-300"
                >
                  <input
                    type="radio"
                    name="role"
                    value={option.value}
                    checked={formData.role === option.value}
                    onChange={handleChange}
                    className="h-4 w-4 border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !allPassed}
            className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-400 hover:text-indigo-300">
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register