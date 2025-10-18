import { redirect } from 'next/navigation'
import { useAuth } from './providers'
import Dashboard from '@/components/Dashboard'

export default function HomePage() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    redirect('/login')
  }

  return <Dashboard />
}
