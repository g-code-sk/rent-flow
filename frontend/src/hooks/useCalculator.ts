import { calculatorReducer, createInitialCalculatorState } from '@/lib/calculator/calculatorReducer'
import type { CalculatorStateLocalStorage, LoadedScenario, ScenarioSnapshotInputs } from '@/lib/calculator/calculatorTypes'
import { expenses } from '@/lib/expenses'
import { useReducer } from 'react'

export function useCalculator() {
   const [state, dispatch] = useReducer(calculatorReducer, expenses, createInitialCalculatorState)
   const { formValues, formYearlyCounts, activeExpenseIds, taxDetailsOpen, currentScenario: loadedScenario } = state

   const hasStarted = formValues.rentMonthly > 0 || activeExpenseIds.length > 0
   const catalogExpenses = expenses.filter(expense => !activeExpenseIds.includes(expense.id))
   const activeExpenses = activeExpenseIds
      .map(id => expenses.find(expense => expense.id === id))
      .filter((expense): expense is (typeof expenses)[number] => Boolean(expense))

   function setFormStateValue(id: string, value: number) {
      dispatch({ type: 'setValue', id, value })
   }

   function setFormYearlyCount(id: string, value: number) {
      dispatch({ type: 'setYearlyCount', id, value })
   }

   function addExpense(id: string) {
      dispatch({ type: 'addExpense', id })
   }

   function removeExpense(id: string) {
      dispatch({ type: 'removeExpense', id })
   }

   function loadDemo() {
      dispatch({ type: 'loadDemo' })
   }

   function loadFromLocalStorage(state: CalculatorStateLocalStorage | null) {
      dispatch({ type: 'loadFromLocalStorage', state })
   }

   function loadScenario(snapshot: ScenarioSnapshotInputs, scenario: LoadedScenario) {
      dispatch({ type: 'loadScenario', snapshot, scenario })
   }

   function resetCalculator() {
      dispatch({ type: 'reset' })
   }

   function setTaxDetailsOpen(open: boolean) {
      dispatch({ type: 'setTaxDetailsOpen', open })
   }

   return {
      formValues,
      formYearlyCounts,
      activeExpenseIds,
      taxDetailsOpen,
      loadedScenario,
      hasStarted,
      activeExpenses,
      catalogExpenses,
      setFormStateValue,
      setFormYearlyCount,
      addExpense,
      removeExpense,
      loadDemo,
      loadFromLocalStorage,
      loadScenario,
      resetCalculator,
      setTaxDetailsOpen,
   }
}
