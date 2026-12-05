import { Navigate, Outlet } from 'react-router-dom'
import { authClient } from '@/lib/authClient'

export function GuestRoute() {
   const { data, isPending } = authClient.useSession()

   if (isPending) return null

   if (data?.user) return <Navigate to="/" replace />

   return <Outlet />
}
