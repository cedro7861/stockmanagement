import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { registerApi } from '../lib/api'

const schema = z.object({
  name: z.string().min(1, 'Full name is required').max(120),
  email: z.string().email('Enter a valid email').max(160),
  password: z.string().min(6, 'Minimum 6 characters').max(128),
})

type FormValues = z.infer<typeof schema>

export default function Register() {
  const navigate = useNavigate()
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
      await registerApi(values.name, values.email, values.password)
      navigate('/login', { replace: true })
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Registration failed'
      setApiError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white shadow-xl rounded-xl p-8 border border-pink-100">
        <div className="mb-6 text-center">
          <div className="mx-auto h-12 w-12 rounded-lg bg-pink-500 text-white grid place-items-center font-bold">SM</div>
          <h1 className="mt-4 text-2xl font-semibold text-gray-800">Create your account</h1>
          <p className="mt-1 text-sm text-gray-500">Start managing inventory and orders</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {apiError && (
            <div className="rounded-md bg-red-50 text-red-700 px-3 py-2 text-sm border border-red-200">{apiError}</div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700">Full name</label>
            <input
              type="text"
              className="mt-1 block w-full rounded-md border border-pink-200 px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              placeholder="Jane Doe"
              {...register('name')}
              disabled={submitting}
            />
            {errors.name && (<p className="mt-1 text-sm text-red-600">{errors.name.message}</p>)}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              autoComplete="email"
              className="mt-1 block w-full rounded-md border border-pink-200 px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              placeholder="you@example.com"
              {...register('email')}
              disabled={submitting}
            />
            {errors.email && (<p className="mt-1 text-sm text-red-600">{errors.email.message}</p>)}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              autoComplete="new-password"
              className="mt-1 block w-full rounded-md border border-pink-200 px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              placeholder="••••••••"
              {...register('password')}
              disabled={submitting}
            />
            {errors.password && (<p className="mt-1 text-sm text-red-600">{errors.password.message}</p>)}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center rounded-lg bg-pink-500 px-4 py-3 text-white font-semibold hover:bg-pink-600 focus:outline-none focus:ring-2 focus:ring-pink-500 disabled:opacity-70 transition duration-150"
          >
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create account
          </button>
          <div className="text-center">
            <span className="text-sm text-gray-600">Already have an account?</span>{' '}
            <Link to="/login" className="text-sm font-medium text-pink-600 hover:text-pink-700">Sign in</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
