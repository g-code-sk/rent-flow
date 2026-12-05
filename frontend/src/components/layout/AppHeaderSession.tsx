import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { getAuthErrorMessage, signOutFailedMessage } from '@schemas/authSchemas'
import { authClient } from '@/lib/authClient'

export function AppHeaderSession() {
   const navigate = useNavigate()
   const { data, isPending } = authClient.useSession()
   const [isSigningOut, setIsSigningOut] = useState(false)
   const [error, setError] = useState<string | undefined>()

   async function onSignOut() {
      setIsSigningOut(true)
      setError(undefined)

      try {
         const result = await authClient.signOut()

         if (!result.error) {
            navigate('/', { replace: true })
            return
         }

         setError(getAuthErrorMessage(result.error.code, result.error.message, signOutFailedMessage))
      } catch {
         setError(signOutFailedMessage)
      } finally {
         setIsSigningOut(false)
      }
   }

   if (isPending) return null

   const name = data?.user?.name?.trim()

   if (data?.user) {
      return (
         <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-2 sm:gap-3">
               {name ? <span className="max-w-40 truncate text-sm font-medium text-stone-900">{name}</span> : null}
               <button
                  type="button"
                  onClick={onSignOut}
                  disabled={isSigningOut}
                  className="rounded-xl border border-stone-300 bg-white/70 px-3 py-1.5 text-sm font-semibold text-stone-800 shadow-sm transition hover:bg-white disabled:opacity-60"
               >
                  {isSigningOut ? 'Odhlasujem…' : 'Odhlásiť sa'}
               </button>
            </div>
            {error ? (
               <p className="max-w-48 text-right text-xs leading-snug text-rose-800" role="alert">
                  {error}
               </p>
            ) : null}
         </div>
      )
   }

   return (
      <NavLink
         to="/prihlasenie"
         className="rounded-xl bg-teal-900 px-3 py-1.5 text-sm font-semibold text-white shadow-md shadow-teal-950/20 transition hover:bg-teal-800"
      >
         Prihlásiť sa
      </NavLink>
   )
}
