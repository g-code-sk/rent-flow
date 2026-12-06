import { useState, type ReactNode } from 'react'
import { SaveScenarioDialog } from '@/components/calculator/SaveScenarioDialog'
import { TextButton } from '@/components/ui/TextButton'
import { authClient } from '@/lib/authClient'
import type { FormValues, FormYearlyCounts } from '@/lib/calculator'

type SaveScenarioButtonProps = {
   formValues: FormValues
   formYearlyCounts: FormYearlyCounts
   activeExpenseIds: string[]
}

export function SaveScenarioButton({ formValues, formYearlyCounts, activeExpenseIds }: SaveScenarioButtonProps) {
   const { data, isPending } = authClient.useSession()
   const [open, setOpen] = useState(false)
   const [notice, setNotice] = useState<ReactNode>()

   if (isPending || !data?.user) {
      return null
   }

   return (
      <>
         <TextButton onClick={() => setOpen(true)}>Uložiť scenár</TextButton>
         {notice ? (
            <p className="basis-full text-sm text-teal-900" role="status">
               {notice}
            </p>
         ) : null}
         <SaveScenarioDialog
            open={open}
            formValues={formValues}
            formYearlyCounts={formYearlyCounts}
            activeExpenseIds={activeExpenseIds}
            onClose={() => setOpen(false)}
            onSaved={message => {
               setNotice(message)
               setOpen(false)
            }}
         />
      </>
   )
}
