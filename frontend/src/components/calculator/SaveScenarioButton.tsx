import { useState } from 'react'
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

   if (isPending || !data?.user) {
      return null
   }

   return (
      <>
         <TextButton onClick={() => setOpen(true)}>Uložiť scenár</TextButton>
         <SaveScenarioDialog
            open={open}
            formValues={formValues}
            formYearlyCounts={formYearlyCounts}
            activeExpenseIds={activeExpenseIds}
            onClose={() => setOpen(false)}
         />
      </>
   )
}
