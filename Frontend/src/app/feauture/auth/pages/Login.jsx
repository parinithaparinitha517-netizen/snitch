import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useSelector } from 'react-redux'
import { useAuth } from '../hook/useAuth.js'

const Login = () => {
  const { Handlelogin } = useAuth()
  const navigate = useNavigate()
  const { error, loading } = useSelector((state) => state.auth)

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await Handlelogin({
        email: formData.email,
        password: formData.password,
      })
      navigate('/')
    } catch {
      // Error is surfaced via Redux state.
    }
  }

  const handleGoogleLogin = () => {
    window.location.href = 'http://localhost:3000/auth/google'
  }

  return (
    <div className="min-h-screen bg-[#0e0e11] flex items-center justify-center px-4 py-10 sm:py-14 text-zinc-100">
      {/* Login Card */}
      <div className="w-full max-w-[440px] bg-[#141418] border border-zinc-800/90 rounded-2xl p-7 sm:p-9 shadow-2xl shadow-black/50">

        {/* Brand Header */}
        <div className="text-center mb-8">
          <h1 className="text-white text-3xl font-bold tracking-[0.25em] uppercase select-none">
            SNITCH
          </h1>
          <div className="h-0.5 w-8 bg-[#f5c400] mx-auto mt-2.5 rounded-full" />
        </div>

        {/* Heading */}
        <div className="mb-6 text-center sm:text-left">
          <h2 className="text-white text-xl sm:text-2xl font-semibold tracking-tight">
            Welcome back
          </h2>
          <p className="text-zinc-400 text-sm mt-1">
            Sign in to continue to your account
          </p>
        </div>

        {/* Continue with Google */}
        
        {/* Divider */}
        <div className="flex items-center gap-4 my-5">
          <div className="flex-1 h-px bg-zinc-700/80" />
          <span className="text-xs text-zinc-500 uppercase tracking-wider whitespace-nowrap">
            Or sign in with email
          </span>
          <div className="flex-1 h-px bg-zinc-700/80" />
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Email */}
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-zinc-300 tracking-wider uppercase"
            >
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full bg-[#1b1b20] border border-zinc-700/80 text-white text-sm rounded-lg px-3.5 py-2.5 placeholder-zinc-500 outline-none transition-all duration-200 focus:border-[#f5c400] focus:ring-1 focus:ring-[#f5c400]/40 hover:border-zinc-600"
            />
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-zinc-300 tracking-wider uppercase"
              >
                Password
              </label>
              <a
                href="#"
                className="text-xs text-[#f5c400] hover:text-[#ffd000] transition-colors duration-150"
              >
                Forgot password?
              </a>
            </div>

            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full bg-[#1b1b20] border border-zinc-700/80 text-white text-sm rounded-lg px-3.5 py-2.5 pr-11 placeholder-zinc-500 outline-none transition-all duration-200 focus:border-[#f5c400] focus:ring-1 focus:ring-[#f5c400]/40 hover:border-zinc-600"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors duration-150 p-1 focus:outline-none"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#f5c400] hover:bg-[#ffd000] active:bg-[#dbae00] disabled:opacity-60 disabled:cursor-not-allowed text-[#0e0e11] font-semibold text-sm rounded-lg py-3 tracking-wide transition-all duration-200 shadow-md shadow-[#f5c400]/15 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#f5c400]/60 cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </form>
        
<button
  type="button"
  onClick={handleGoogleLogin}
  className="mt-4 w-full flex items-center justify-center gap-3 bg-white hover:bg-zinc-100 active:bg-zinc-200 text-zinc-800 font-semibold text-sm rounded-lg py-3 transition-all duration-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#f5c400]/70 focus:ring-offset-2 focus:ring-offset-[#141418] cursor-pointer"
>
  {/* Google Logo */}
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 48 48"
    className="w-5 h-5 shrink-0"
    aria-hidden="true"
  >
    <path
      fill="#4285F4"
      d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15z"
    />
    <path
      fill="#34A853"
      d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.5H5.8v5.3A20 20 0 0 0 24 44z"
    />
    <path
      fill="#FBBC05"
      d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8z"
    />
    <path
      fill="#EA4335"
      d="M24 11.9c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.9 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.3c1.6-4.9 6.1-8.5 11.4-8.5z"
    />
  </svg>

  Continue with Google
</button>

        

        {/* Error Message */}
        {error && (
          <p role="alert" className="mt-4 text-center text-sm text-red-400">
            {Array.isArray(error)
              ? error.map((e) => e.msg || e).join(', ')
              : error}
          </p>
        )}

        {/* Footer */}
        <p className="text-center text-zinc-400 text-xs mt-6">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="text-[#f5c400] hover:text-[#ffd000] transition-colors duration-150 font-medium ml-1"
          >
            Create one
          </Link>
        </p>

      </div>
    </div>
  )
}

export default Login
