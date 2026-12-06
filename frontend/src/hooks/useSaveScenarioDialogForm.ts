import { useEffect, useReducer } from 'react'
import { fetchAsJson, type ApiResponse } from '@/lib/api'

export const PROPERTY_MODE = {
   existing: 'existing',
   new: 'new',
} as const

export type PropertyMode = (typeof PROPERTY_MODE)[keyof typeof PROPERTY_MODE]

export type PropertySummary = {
   id: string
   name: string
   updatedAt: string
}

const defaultScenarioName = 'Základný scenár'

type SaveScenarioDialogFormState = {
   scenarioName: string
   propertyName: string
   mode: PropertyMode
   propertyId: string
   properties: PropertySummary[]
   isLoadingProperties: boolean
   error: string | undefined
   fieldErrors: Record<string, string>
}

type SaveScenarioDialogFormAction =
   | { type: 'dialog_opened' }
   | { type: 'properties_loaded'; result: ApiResponse<{ properties: PropertySummary[] }> }
   | { type: 'field_changed'; field: 'scenarioName' | 'propertyName' | 'propertyId'; value: string }
   | { type: 'mode_changed'; mode: PropertyMode }
   | { type: 'submit_started' }
   | { type: 'submit_validation_failed'; fieldErrors: Record<string, string>; error?: string }
   | { type: 'submit_failed'; error: string }
   | { type: 'submit_field_errors'; fieldErrors: Record<string, string> }

function createSaveScenarioFormStateWhenOpened(): SaveScenarioDialogFormState {
   return {
      scenarioName: defaultScenarioName,
      propertyName: '',
      mode: PROPERTY_MODE.new,
      propertyId: '',
      properties: [],
      isLoadingProperties: true,
      error: undefined,
      fieldErrors: {},
   }
}

function getSaveScenarioFormStateAfterPropertiesLoad(
   state: SaveScenarioDialogFormState,
   result: ApiResponse<{ properties: PropertySummary[] }>,
): SaveScenarioDialogFormState {
   const next = { ...state, isLoadingProperties: false }

   if (!result.ok) {
      return {
         ...next,
         properties: [],
         mode: PROPERTY_MODE.new,
         propertyId: '',
         error: result.error.message,
      }
   }

   const properties = result.data.properties
   const mostRecent = properties[0]

   return {
      ...next,
      properties,
      error: undefined,
      mode: mostRecent ? PROPERTY_MODE.existing : PROPERTY_MODE.new,
      propertyId: mostRecent?.id ?? '',
   }
}

function saveScenarioDialogFormReducer(
   state: SaveScenarioDialogFormState,
   action: SaveScenarioDialogFormAction,
): SaveScenarioDialogFormState {
   switch (action.type) {
      case 'dialog_opened':
         return createSaveScenarioFormStateWhenOpened()
      case 'properties_loaded':
         return getSaveScenarioFormStateAfterPropertiesLoad(state, action.result)
      case 'field_changed':
         return { ...state, [action.field]: action.value }
      case 'mode_changed':
         return { ...state, mode: action.mode }
      case 'submit_started':
         return { ...state, error: undefined }
      case 'submit_validation_failed':
         return { ...state, fieldErrors: action.fieldErrors, error: action.error }
      case 'submit_failed':
         return { ...state, fieldErrors: {}, error: action.error }
      case 'submit_field_errors':
         return { ...state, fieldErrors: action.fieldErrors }
      default:
         return state
   }
}

export function useSaveScenarioDialogForm(open: boolean) {
   const [state, dispatch] = useReducer(saveScenarioDialogFormReducer, createSaveScenarioFormStateWhenOpened())

   useEffect(() => {
      if (!open) {
         return
      }

      let cancelled = false
      dispatch({ type: 'dialog_opened' })

      async function loadProperties() {
         const result = await fetchAsJson<{ properties: PropertySummary[] }>('/api/properties')
         if (cancelled) {
            return
         }
         dispatch({ type: 'properties_loaded', result })
      }

      void loadProperties()

      return () => {
         cancelled = true
      }
   }, [open])

   return { state, dispatch }
}