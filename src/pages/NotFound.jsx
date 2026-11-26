import { Link } from 'react-router-dom'
import { buttonVariants, Card } from '@/components/ui'

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center p-4">
      <Card padding="lg" className="text-center">
        <p className="text-6xl font-extrabold text-gold-metal">404</p>
        <h1 className="mt-2 text-xl font-bold">Page not found</h1>
        <Link to="/" className={buttonVariants({ variant: 'primary', className: 'mt-6' })}>Go home</Link>
      </Card>
    </div>
  )
}
