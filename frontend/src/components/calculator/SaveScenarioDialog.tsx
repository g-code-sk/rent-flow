import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { saveScenarioSchema, scenarioSchemaVersion } from '@schemas/scenarioSchemas'
import { Dialog } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { Radio } from '@/components/ui/Radio'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { getFieldErrorMessage, fetchAsJson, postJson, readFieldErrors } from '@/lib/api'
import type { FormValues, FormYearlyCounts } from '@/lib/calculator'

const propertyNamePlaceholder = 'napr. Bratislava – Ružinov'
const propertyNameHint = 'Mesto, mestská časť alebo vlastný názov bytu'
const defaultScenarioName = 'Základný scenár'
const scenarioNameHint = 'Názov, podľa ktorého scenár neskôr nájdete.'

const PROPERTY_MODE = {
   existing: 'existing',
   new: 'new',
} as const

type PropertyMode = (typeof PROPERTY_MODE)[keyof typeof PROPERTY_MODE]

type PropertySummary = {
   id: string
   name: string
   updatedAt: string
}

type SaveScenarioResponse = {
   property: { id: string; name: string }
   scenario: { id: string; name: string; propertyId: string }
}

type SaveScenarioDialogProps = {
   open: boolean
   formValues: FormValues
   formYearlyCounts: FormYearlyCounts
   activeExpenseIds: string[]
   onClose: () => void
   onSaved: (message: ReactNode) => void
}

export function SaveScenarioDialog({ open, formValues, formYearlyCounts, activeExpenseIds, onClose, onSaved }: SaveScenarioDialogProps) {
   const [properties, setProperties] = useState<PropertySummary[]>([])
   const [mode, setMode] = useState<PropertyMode>(PROPERTY_MODE.new)
   const [propertyId, setPropertyId] = useState('')
   const [propertyName, setPropertyName] = useState('')
   const [scenarioName, setScenarioName] = useState(defaultScenarioName)
   const [isLoading, setIsLoading] = useState(false)
   const [isSaving, setIsSaving] = useState(false)
   const [error, setError] = useState<string | undefined>()
   const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

   useEffect(() => {
      if (!open) {
         return
      }

      let cancelled = false
      setScenarioName(defaultScenarioName)
      setPropertyName('')
      setError(undefined)
      setFieldErrors({})
      setIsLoading(true)

      async function loadProperties() {
         const result = await fetchAsJson<{ properties: PropertySummary[] }>('/api/properties')

         if (cancelled) {
            return
         }

         setIsLoading(false)

         if (!result.ok) {
            setProperties([])
            setMode(PROPERTY_MODE.new)
            setPropertyId('')
            setError(result.error.message)
            return
         }

         const nextProperties = result.data.properties
         const mostRecent = nextProperties[0]
         setProperties(nextProperties)

         if (mostRecent) {
            setMode(PROPERTY_MODE.existing)
            setPropertyId(mostRecent.id)
            return
         }

         setMode(PROPERTY_MODE.new)
         setPropertyId('')
      }

      void loadProperties()

      return () => {
         cancelled = true
      }
   }, [open])

   async function onSubmit(event: FormEvent<HTMLFormElement>) {
      event.preventDefault()
      setError(undefined)

      const body =
         mode === PROPERTY_MODE.new
            ? {
                 name: scenarioName,
                 propertyName,
                 snapshot: {
                    schemaVersion: scenarioSchemaVersion,
                    formValues,
                    formYearlyCounts,
                    activeExpenseIds,
                 },
              }
            : {
                 name: scenarioName,
                 propertyId,
                 snapshot: {
                    schemaVersion: scenarioSchemaVersion,
                    formValues,
                    formYearlyCounts,
                    activeExpenseIds,
                 },
              }

      const parsed = saveScenarioSchema.safeParse(body)
      if (!parsed.success) {
         const errors = readFieldErrors(parsed.error.flatten())
         setFieldErrors(errors)
         if (Object.keys(errors).length === 0) {
            setError('Neplatné údaje.')
         }
         return
      }

      setFieldErrors({})
      setIsSaving(true)
      const result = await postJson<SaveScenarioResponse>('/api/scenarios', parsed.data)
      setIsSaving(false)

      if (!result.ok) {
         const propertyNameError = getFieldErrorMessage(result.error.details, 'propertyName')
         if (propertyNameError) {
            setFieldErrors({ propertyName: propertyNameError })
            return
         }
         setError(result.error.message)
         return
      }

      onSaved(
         <>
            Scenár <strong>{result.data.scenario.name}</strong> je uložený pre nehnuteľnosť <strong>{result.data.property.name}</strong>.
         </>,
      )
   }

   return (
      <Dialog open={open} title="Uložiť scenár" onClose={onClose}>
         <form className="mt-4 grid gap-4" onSubmit={onSubmit}>
            <fieldset className="grid gap-2" disabled={isLoading || isSaving}>
               {properties.length > 0 ? (
                  <>
                     <legend className="text-sm font-medium text-stone-700">Nehnuteľnosť</legend>
                     <div className="flex flex-wrap gap-4 text-sm text-stone-800">
                        <Radio
                           name="propertyMode"
                           value={PROPERTY_MODE.existing}
                           checked={mode === PROPERTY_MODE.existing}
                           onChange={() => setMode(PROPERTY_MODE.existing)}
                        >
                           Existujúca
                        </Radio>
                        <Radio name="propertyMode" value={PROPERTY_MODE.new} checked={mode === PROPERTY_MODE.new} onChange={() => setMode(PROPERTY_MODE.new)}>
                           Nová
                        </Radio>
                     </div>
                  </>
               ) : null}

               {mode === PROPERTY_MODE.existing ? (
                  <Select
                     label="Názov"
                     value={propertyId}
                     onChange={event => setPropertyId(event.target.value)}
                     error={fieldErrors.propertyId}
                     options={properties.map(property => ({ key: property.id, value: property.name }))}
                  />
               ) : (
                  <Input
                     label="Názov"
                     variant="field"
                     value={propertyName}
                     placeholder={propertyNamePlaceholder}
                     onChange={event => setPropertyName(event.target.value)}
                     error={fieldErrors.propertyName}
                     hint={propertyNameHint}
                  />
               )}

               <Input
                  label="Názov scenára"
                  variant="field"
                  value={scenarioName}
                  onChange={event => setScenarioName(event.target.value)}
                  error={fieldErrors.name}
                  hint={scenarioNameHint}
               />
            </fieldset>

            {error ? (
               <p className="text-sm text-rose-800" role="alert">
                  {error}
               </p>
            ) : null}

            <Button type="submit" disabled={isLoading || isSaving}>
               {isSaving ? 'Ukladám…' : 'Uložiť'}
            </Button>
         </form>
      </Dialog>
   )
}
