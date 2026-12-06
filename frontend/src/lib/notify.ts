import type { ReactNode } from 'react'
import { toast } from 'sonner'

const SHORT_DURATION_MS = 10000
const LONG_DURATION_MS = 13000

export const notify = {
   info(message: ReactNode) {
      toast.info(message, { duration: SHORT_DURATION_MS })
   },
   success(message: ReactNode) {
      toast.success(message, { duration: SHORT_DURATION_MS })
   },
   warning(message: ReactNode) {
      toast.warning(message, { duration: LONG_DURATION_MS })
   },
   error(message: ReactNode) {
      toast.error(message, { duration: LONG_DURATION_MS })
   },
}
