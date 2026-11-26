import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button, Field, Input, Select } from '@/components/ui'
import { useForm } from '@/hooks/useForm'
import { isUsernameTaken, signUp } from '@/services/auth'
import { ALLOWED_EMAIL_DOMAIN, errorMessage, isAllowedEmail } from '@/lib/utils'

const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8']

function validate(v) {
  const errors = {}
  if (v.fullName.trim().length < 3) errors.fullName = 'Enter your full name'
  if (!/^[a-z0-9_]{3,20}$/i.test(v.username)) errors.username = '3–20 letters, numbers or _'
  if (!isAllowedEmail(v.email)) errors.email = `Use your @${ALLOWED_EMAIL_DOMAIN} email`
  if (v.password.length < 6) errors.password = 'At least 6 characters'
  return errors
}

export default function Signup() {
  const { values, bind } = useForm({ fullName: '', username: '', email: '', password: '', semester: '1' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) return

    setLoading(true)
    try {
      if (await isUsernameTaken(values.username.toLowerCase())) {
        setErrors({ username: 'Username already taken' })
        return
      }
      const { session } = await signUp(values)
      if (session) {
        toast.success('Account created — welcome to Campus Connect!')
        navigate('/clubs', { replace: true })
      } else {
        toast.success('Check your inbox to confirm your email, then sign in.')
        navigate('/login')
      }
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle={`Only @${ALLOWED_EMAIL_DOMAIN} emails can join.`}
      footer={<>Already a member? <Link to="/login" className="font-medium text-brand-300 hover:underline">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field label="Full name" htmlFor="fullName" error={errors.fullName}>
          <Input placeholder="Ali Raza" {...bind('fullName')} />
        </Field>
        <div className="grid grid-cols-[1fr_7rem] gap-3">
          <Field label="Username" htmlFor="username" error={errors.username}>
            <Input placeholder="ali_raza" {...bind('username')} />
          </Field>
          <Field label="Semester" htmlFor="semester">
            <Select {...bind('semester')}>
              {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </Field>
        </div>
        <Field label="University email" htmlFor="email" error={errors.email}>
          <Input type="email" placeholder={`roll-no@${ALLOWED_EMAIL_DOMAIN}`} autoComplete="email" {...bind('email')} />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password}>
          <Input type="password" placeholder="At least 6 characters" autoComplete="new-password" {...bind('password')} />
        </Field>
        <Button type="submit" className="w-full" size="lg" loading={loading}>Create account</Button>
      </form>
    </AuthLayout>
  )
}
