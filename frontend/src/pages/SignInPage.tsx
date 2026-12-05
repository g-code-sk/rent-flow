import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getAuthErrorField, getAuthErrorMessage, signInFailedMessage, signInSchema } from '@schemas/authSchemas'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { FormProvider } from '@/components/ui/Form'
import { Input } from '@/components/ui/Input'
import { PageEyebrow } from '@/components/ui/PageEyebrow'
import { useZodForm } from '@/hooks/useZodForm'
import { authClient } from '@/lib/authClient'

export function SignInPage() {
   const navigate = useNavigate()
   const form = useZodForm(signInSchema, { email: '', password: '' })
   const [isSubmitting, setIsSubmitting] = useState(false)
   const [error, setError] = useState<string | undefined>()

   async function onSubmit(event: FormEvent<HTMLFormElement>) {
      event.preventDefault()
      form.markSubmitted()

      const parsed = signInSchema.safeParse(form.values)

      if (!parsed.success) {
         return
      }

      setIsSubmitting(true)
      setError(undefined)

      const result = await authClient.signIn.email({
         email: parsed.data.email,
         password: parsed.data.password,
      })

      setIsSubmitting(false)

      if (!result.error) {
         navigate('/', { replace: true })
         return
      }

      const code = result.error.code
      const message = getAuthErrorMessage(code, result.error.message, signInFailedMessage)
      const field = getAuthErrorField(code)

      if (field === 'email' || field === 'password') {
         form.setServerErrors({ [field]: message })
         return
      }

      setError(message)
   }

   return (
      <div className="mx-auto w-full max-w-md">
         <PageEyebrow>Účet</PageEyebrow>
         <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-900">Prihlásenie</h1>
         <p className="mt-3 text-sm leading-relaxed text-stone-600">Prihláste sa e-mailom a heslom.</p>

         <Card as="form" className="mt-8 grid gap-4" onSubmit={onSubmit}>
            <FormProvider form={form}>
               <label className="block text-sm font-medium text-stone-700">
                  E-mail
                  <Input variant="field" type="email" name="email" autoComplete="email" />
               </label>

               <label className="block text-sm font-medium text-stone-700">
                  Heslo
                  <Input variant="field" type="password" name="password" autoComplete="current-password" />
               </label>

               {error ? <p className="text-sm text-rose-800">{error}</p> : null}

               <Button type="submit" disabled={isSubmitting || !form.isValid}>
                  {isSubmitting ? 'Prihlasujem…' : 'Prihlásiť sa'}
               </Button>
            </FormProvider>
         </Card>

         <p className="mt-6 text-center text-sm text-stone-600">
            Nemáte účet?{' '}
            <Link to="/registracia" className="font-medium text-teal-900 underline decoration-teal-900/30 underline-offset-2 hover:decoration-teal-900">
               Registrácia
            </Link>
         </p>
      </div>
   )
}
