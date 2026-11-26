import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button, Field, Input } from '@/components/ui'
import { useForm } from '@/hooks/useForm'
import { signIn } from '@/services/auth'
import { errorMessage } from '@/lib/utils'

export default function Login() {
  const { values, bind } = useForm({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await signIn(values)
      toast.success('Welcome back!')
      navigate(location.state?.from || '/home', { replace: true })
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in with your university email."
      footer={<>New here? <Link to="/signup" className="font-medium text-brand-300 hover:underline">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Email" htmlFor="email">
          <Input type="email" placeholder="you@uos.edu.pk" required autoComplete="email" {...bind('email')} />
        </Field>
        <Field label="Password" htmlFor="password">
          <Input type="password" placeholder="••••••••" required autoComplete="current-password" {...bind('password')} />
        </Field>
        <Button type="submit" className="w-full" size="lg" loading={loading}>Sign in</Button>
      </form>
    </AuthLayout>
  )
}
