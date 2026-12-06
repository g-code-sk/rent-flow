import { calculatorFormService } from '@/lib/calculator/calculatorFormService'
import { expenses, type Expense } from '@/lib/expenses'
import type { CalculatorStateLocalStorage, CalculatorFormValues, CalculatorFormYearlyCountValuess as FormYearlyCountValues } from './calculatorTypes'

export const CALCULATOR_STATE_KEY = 'ostaneznajmu.calculator.draft'
export const CALCULATOR_STATE_TTL_MS = 60 * 60 * 1000

export const calculatorLocalStorageService = {
   get: getCalculatorState,
   save: saveCalculatorState,
   clear: clearCalculatorState,
}

type CalculatorStoredState = CalculatorStateLocalStorage & {
   savedAt: number
}

export function getCalculatorState(): CalculatorStateLocalStorage | null {
   try {
      const rawState = localStorage.getItem(CALCULATOR_STATE_KEY)

      if (!rawState) {
         return null
      }

      const parsedState = JSON.parse(rawState) as Partial<CalculatorStoredState>

      if (typeof parsedState.savedAt !== 'number' || !Number.isFinite(parsedState.savedAt) || Date.now() - parsedState.savedAt > CALCULATOR_STATE_TTL_MS) {
         clearCalculatorState()
         return null
      }

      const knownExpenseIds = new Set(expenses.map(expense => expense.id))

      const activeExpenseIds = Array.isArray(parsedState.activeExpenseIds)
         ? [...new Set(parsedState.activeExpenseIds.filter((id): id is string => typeof id === 'string' && knownExpenseIds.has(id)))]
         : []

      return {
         formValues: getValidFormValues(parsedState.formValues, expenses),
         formYearlyCounts: getValidYearlyCounts(parsedState.formYearlyCounts, expenses),
         activeExpenseIds,
         taxDetailsOpen: parsedState.taxDetailsOpen === true,

      }
   } catch {
      clearCalculatorState()
      return null
   }
}

export function saveCalculatorState(state: CalculatorStateLocalStorage) {
   try {
      const payload: CalculatorStoredState = {
         savedAt: Date.now(),
         ...state,
      }
      localStorage.setItem(CALCULATOR_STATE_KEY, JSON.stringify(payload))
   } catch {
      // Private mode or quota - draft is best-effort.
   }
}

export function clearCalculatorState() {
   try {
      localStorage.removeItem(CALCULATOR_STATE_KEY)
   } catch {
      // Ignore storage failures.
   }
}

function getFiniteNumber(value: unknown): number | null {
   return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null
}

function getValidFormValues(rawFormValues: unknown, expenses: Expense[]): CalculatorFormValues {
   const form = calculatorFormService.getEmptyCalculatorFormValues(expenses)

   if (!rawFormValues || typeof rawFormValues !== 'object') {
      return form
   }

   const formValues = rawFormValues as Partial<CalculatorFormValues>

   const rent = getFiniteNumber(formValues?.rentMonthly)

   if (rent !== null) {
      form.rentMonthly = rent
   }

   expenses.forEach(expense => {
      const value = getFiniteNumber(formValues[expense.id])

      if (value !== null) {
         form[expense.id] = value
      }
   })

   return form
}

function getValidYearlyCounts(rawYearlyCounts: unknown, expenses: Expense[]): FormYearlyCountValues {
   const counts = calculatorFormService.getDefaultYearlyCountValuess(expenses)

   if (!rawYearlyCounts || typeof rawYearlyCounts !== 'object') {
      return counts
   }

   const source = rawYearlyCounts as Partial<FormYearlyCountValues>

   expenses.forEach(expense => {
      const value = getFiniteNumber(source[expense.id])

      if (value !== null) {
         counts[expense.id] = value
      }
   })

   return counts
}