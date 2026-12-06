import { optOutSchema } from '@schemas/engagementSchemas'
import { Button } from '@/components/ui/Button'
import { FormProvider } from '@/components/ui/Form'
import { Input } from '@/components/ui/Input'
import { useFormSubmit } from '@/hooks/useFormSubmit'
import { useZodForm } from '@/hooks/useZodForm'

export function OptOutForm() {
   const form = useZodForm(optOutSchema, { email: '', website: '' })
   const { isSubmitting, onSubmit } = useFormSubmit(form, '/api/opt-out', {
      successMessage: 'E-mail sme odstránili zo zoznamu noviniek a z nápadov. Text nápadu ostáva.',
   })

   return (
      <FormProvider form={form}>
         <form className="mt-4 grid gap-4" onSubmit={onSubmit}>
            <Input label="E-mail" variant="field" type="email" name="email" autoComplete="email" />
            <Input label="Web" labelClassName="sr-only" type="text" name="website" tabIndex={-1} autoComplete="off" />

            <Button type="submit" disabled={isSubmitting || !form.isValid}>
               {isSubmitting ? 'Odosielam…' : 'Odhlásiť e-mail'}
            </Button>
         </form>
      </FormProvider>
   )
}
