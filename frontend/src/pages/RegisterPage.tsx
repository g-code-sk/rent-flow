import { type FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAuthErrorMessage, getRegisterFieldForAuthErrorCode, registerSchema } from '@schemas/authSchemas'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { FormProvider } from '@/components/ui/Form'
import { Input } from '@/components/ui/Input'
import { PageEyebrow } from '@/components/ui/PageEyebrow'
import { useZodForm } from '@/hooks/useZodForm'
import { authClient } from '@/lib/authClient'

export function RegisterPage() {
   const navigate = useNavigate()
   const form = useZodForm(registerSchema, { name: '', email: '', password: '' })
   const [isSubmitting, setIsSubmitting] = useState(false)
   const [error, setError] = useState<string | undefined>()

   async function onSubmit(event: FormEvent<HTMLFormElement>) {
      event.preventDefault()
      form.markSubmitted()

      const parsed = registerSchema.safeParse(form.values)

      if (!parsed.success) {
         return
      }

      setIsSubmitting(true)
      setError(undefined)

      const result = await authClient.signUp.email({
         name: parsed.data.name,
         email: parsed.data.email,
         password: parsed.data.password,
      })

      setIsSubmitting(false)

      if (!result.error) {
         navigate('/', { replace: true })
         return
      }

      const code = result.error.code
      const message = getAuthErrorMessage(code, result.error.message)
      const field = getRegisterFieldForAuthErrorCode(code)

      if (field) {
         form.setServerErrors({ [field]: message })
         return
      }

      setError(message)
   }

   return (
      <div className="mx-auto w-full max-w-md">
         <PageEyebrow>Účet</PageEyebrow>
         <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-900">Registrácia</h1>
         <p className="mt-3 text-sm leading-relaxed text-stone-600">Účet si vytvoríte e-mailom a heslom. Po registrácii zostanete prihlásený.</p>

         <Card as="form" className="mt-8 grid gap-4" onSubmit={onSubmit}>
            <FormProvider form={form}>
               <label className="block text-sm font-medium text-stone-700">
                  Meno
                  <span id="name-hint" className="mt-1 block text-xs font-normal leading-relaxed text-stone-500">
                     Nemusí to byť celé meno. Môže to byť prezývka.
                  </span>
                  <Input variant="field" type="text" name="name" autoComplete="nickname" aria-describedby="name-hint" />
               </label>

               <label className="block text-sm font-medium text-stone-700">
                  E-mail
                  <Input variant="field" type="email" name="email" autoComplete="email" />
               </label>

               <label className="block text-sm font-medium text-stone-700">
                  Heslo
                  <Input variant="field" type="password" name="password" autoComplete="new-password" />
               </label>

               {error ? <p className="text-sm text-rose-800">{error}</p> : null}

               <Button type="submit" disabled={isSubmitting || !form.isValid}>
                  {isSubmitting ? 'Vytváram účet…' : 'Vytvoriť účet'}
               </Button>
            </FormProvider>
         </Card>
      </div>
   )
}
