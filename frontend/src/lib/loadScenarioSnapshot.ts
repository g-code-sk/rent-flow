import { getEmptyCalculatorFormValues, getDefaultYearlyCountValuess } from '@/lib/calculator/calculatorFormService'
import type { CalculatorFormValues, CalculatorFormYearlyCountValuess, ScenarioSnapshotInputs } from '@/lib/calculator/calculatorTypes'
import type { Expense } from '@/lib/expenses'

const MAX_AMOUNT = 1_000_000_000
const MAX_YEARLY_COUNT = 366

type LoadedCalculatorInputs = {
   formValues: CalculatorFormValues
   formYearlyCounts: CalculatorFormYearlyCountValuess
   activeExpenseIds: string[]
}

function finiteAmount(value: unknown): number | null {
   return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= MAX_AMOUNT ? value : null
}

function yearlyCount(value: unknown): number | null {
   return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= MAX_YEARLY_COUNT ? value : null
}

export function loadScenarioSnapshot(snapshot: ScenarioSnapshotInputs, catalog: Expense[]): LoadedCalculatorInputs {
   const formValues = getEmptyCalculatorFormValues(catalog)
   const formYearlyCounts = getDefaultYearlyCountValuess(catalog)
   const rent = finiteAmount(snapshot.formValues.rentMonthly)
   if (rent !== null) {
      formValues.rentMonthly = rent
   }

   const knownIds = new Set(catalog.map(expense => expense.id))
   catalog.forEach(expense => {
      const value = finiteAmount(snapshot.formValues[expense.id])
      if (value !== null) {
         formValues[expense.id] = value
      }

      const count = yearlyCount(snapshot.formYearlyCounts[expense.id])
      if (count !== null) {
         formYearlyCounts[expense.id] = count
      }
   })

   const activeExpenseIds: string[] = []
   const seen = new Set<string>()
   for (const id of snapshot.activeExpenseIds) {
      if (!knownIds.has(id) || seen.has(id)) {
         continue
      }
      seen.add(id)
      activeExpenseIds.push(id)
   }

   return { formValues, formYearlyCounts, activeExpenseIds }
}
