import { useState } from 'react'
import { MyScenariosDialog } from '@/components/calculator/MyScenariosDialog'
import { TextButton } from '@/components/ui/TextButton'
import { authClient } from '@/lib/authClient'
import type { LoadedScenario, ScenarioSnapshotInputs } from '@/lib/calculator/calculatorTypes'

type MyScenariosButtonProps = {
   loadedScenario: LoadedScenario | null
   onLoad: (snapshot: ScenarioSnapshotInputs, scenario: LoadedScenario) => void
}

export function MyScenariosButton({ loadedScenario, onLoad }: MyScenariosButtonProps) {
   const { data, isPending } = authClient.useSession()
   const [open, setOpen] = useState(false)

   if (isPending || !data?.user) {
      return null
   }

   return (
      <>
         <TextButton onClick={() => setOpen(true)}>Moje scenáre</TextButton>
         <MyScenariosDialog open={open} loadedScenarioId={loadedScenario?.id ?? null} onClose={() => setOpen(false)} onLoad={onLoad} />
      </>
   )
}
