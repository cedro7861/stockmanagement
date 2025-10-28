import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import { loginApi } from '../lib/api'

const schema = z.object({
  identifier: z
    .string()
    .min(1, 'Username or email is required')
    .max(120),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters')
    .max(128),
})

type FormValues = z.infer<typeof schema>

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const loginWithToken = useAuthStore(s => s.loginWithToken)
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
  })

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true)
    setApiError(null)
    try {
      const res = await loginApi(values.identifier, values.password)
      loginWithToken(res.token)
      const state = location.state as { from?: { pathname?: string } } | null
      const from = state?.from?.pathname || '/dashboard'
      navigate(from, { replace: true })
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Login failed'
      setApiError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white shadow-xl rounded-lg p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto h-12 w-12 rounded-lg bg-indigo-600 text-white grid place-items-center font-bold">SM</div>
          <h1 className="mt-4 text-2xl font-semibold text-slate-800">Sign in to Stock Management</h1>
          <p className="mt-1 text-sm text-slate-500">Manage inventory, orders, and suppliers</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {apiError && (
            <div className="rounded-md bg-red-50 text-red-700 px-3 py-2 text-sm border border-red-200">{apiError}</div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700">Username or Email</label>
            <input
              type="text"
              autoComplete="username email"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="you@example.com"
              {...register('identifier')}
              disabled={submitting}
            />
            {errors.identifier && (
              <p className="mt-1 text-sm text-red-600">{errors.identifier.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              autoComplete="current-password"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="••••••••"
              {...register('password')}
              disabled={submitting}
            />
            {errors.password && (
              <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-white font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-70"
          >
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Sign in
          </button>
          <div className="text-center">
            <span className="text-sm text-slate-600">Don't have an account?</span>{' '}
            <Link to="/register" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
              Create account
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
