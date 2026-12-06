import { useEffect, useState } from 'react'
import { scenarioSnapshotSchema, type ScenarioSnapshot } from '@schemas/scenarioSchemas'
import { Dialog } from '@/components/ui/Dialog'
import { fetchAsJson } from '@/lib/api'
import type { LoadedScenario } from '@/lib/calculatorReducer'
import { notify } from '@/lib/notify'

type ListedScenario = {
   id: string
   name: string
   createdAt: string
   snapshot: unknown
}

type ListedProperty = {
   id: string
   name: string
   scenarios: ListedScenario[]
}

type MyScenariosDialogProps = {
   open: boolean
   loadedScenarioId: string | null
   onClose: () => void
   onLoad: (snapshot: ScenarioSnapshot, scenario: LoadedScenario) => void
}

export function MyScenariosDialog({ open, loadedScenarioId, onClose, onLoad }: MyScenariosDialogProps) {
   const [properties, setProperties] = useState<ListedProperty[]>([])
   const [isLoading, setIsLoading] = useState(false)
   const [loadError, setLoadError] = useState<string | null>(null)

   useEffect(() => {
      if (!open) {
         return
      }

      let cancelled = false
      setIsLoading(true)
      setLoadError(null)

      async function loadProperties() {
         const result = await fetchAsJson<{ properties: ListedProperty[] }>('/api/properties')
         if (cancelled) {
            return
         }

         setIsLoading(false)
         if (!result.ok) {
            setProperties([])
            setLoadError(result.error.message)
            notify.error(result.error.message)
            return
         }

         setProperties(result.data.properties)
      }

      void loadProperties()

      return () => {
         cancelled = true
      }
   }, [open])

   function loadScenario(property: ListedProperty, scenario: ListedScenario) {
      const parsed = scenarioSnapshotSchema.safeParse(scenario.snapshot)
      if (!parsed.success) {
         notify.error('Scenár sa nepodarilo načítať.')
         return
      }

      onLoad(parsed.data, {
         id: scenario.id,
         name: scenario.name,
         propertyId: property.id,
         propertyName: property.name,
      })
      onClose()
   }

   return (
      <Dialog open={open} title="Moje scenáre" onClose={onClose}>
         {isLoading ? <p className="mt-4 text-sm text-stone-500">Načítavam…</p> : null}
         {!isLoading && loadError ? <p className="mt-4 text-sm text-stone-600">{loadError}</p> : null}
         {!isLoading && !loadError && properties.length === 0 ? (
            <p className="mt-4 text-sm text-stone-600">Zatiaľ nemáte uložené scenáre.</p>
         ) : null}
         {!isLoading && !loadError && properties.length > 0 ? (
            <div className="mt-4 max-h-[60vh] space-y-4 overflow-y-auto">
               {properties.map(property => (
                  <section key={property.id}>
                     <h3 className="px-2 text-sm font-medium text-stone-900">{property.name}</h3>
                     {property.scenarios.length === 0 ? <p className="mt-1 px-2 text-sm text-stone-500">Žiadne uložené scenáre.</p> : null}
                     <ul className="mt-1">
                        {property.scenarios.map(scenario => {
                           const isActive = loadedScenarioId === scenario.id
                           return (
                              <li key={scenario.id}>
                                 <button
                                    type="button"
                                    aria-current={isActive ? 'true' : undefined}
                                    className={[
                                       'flex w-full items-baseline justify-between gap-3 rounded-lg px-2 py-1.5 text-left text-sm',
                                       isActive ? 'bg-teal-50 font-medium text-teal-950' : 'text-stone-800 hover:bg-stone-100',
                                    ].join(' ')}
                                    onClick={() => loadScenario(property, scenario)}
                                 >
                                    <span>{scenario.name}</span>
                                    <time className="shrink-0 text-xs tabular-nums text-stone-500" dateTime={scenario.createdAt}>
                                       {formatScenarioDate(scenario.createdAt)}
                                    </time>
                                 </button>
                              </li>
                           )
                        })}
                     </ul>
                  </section>
               ))}
            </div>
         ) : null}
      </Dialog>
   )
}

function formatScenarioDate(value: string): string {
   const date = new Date(value)
   if (Number.isNaN(date.getTime())) {
      return ''
   }

   return new Intl.DateTimeFormat('sk-SK', { day: 'numeric', month: 'numeric', year: 'numeric' }).format(date)
}
