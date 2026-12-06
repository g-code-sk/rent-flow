import { useState, type FormEvent, type ReactNode } from 'react'
import type { ZodForm } from '@/hooks/useZodForm'
import { postJson, readFieldErrors } from '@/lib/api'
import { notify } from '@/lib/notify'

type FormSubmitOptions = {
   successMessage: ReactNode
   onSuccess?: () => void
}

export function useFormSubmit(form: ZodForm, url: string, options: FormSubmitOptions) {
   const [isSubmitting, setIsSubmitting] = useState(false)

   async function onSubmit(event: FormEvent<HTMLFormElement>) {
      event.preventDefault()
      form.markSubmitted()
      if (!form.isValid) {
         return
      }

      setIsSubmitting(true)

      const result = await postJson<null>(url, form.values)

      setIsSubmitting(false)

      if (result.ok) {
         notify.success(options.successMessage)
         options.onSuccess?.()
         return
      }

      const fieldErrors = readFieldErrors(result.error.details)
      form.setServerErrors(fieldErrors)
      if (Object.keys(fieldErrors).length === 0) {
         notify.error(result.error.message)
      }
   }

   return { isSubmitting, onSubmit }
}
