import {
   getEmptyCalculatorFormValues,
   getDemoActiveExpenseIds,
   getDefaultCalculatorFormValues,
   getDefaultYearlyCountValuess,
} from '@/lib/calculator/calculatorFormService'
import { expenses, type Expense } from '@/lib/expenses'
import { loadScenarioSnapshot } from '@/lib/loadScenarioSnapshot'
import type { CalculatorState, CalculatorStateLocalStorage, LoadedScenario, ScenarioSnapshotInputs } from './calculatorTypes'

type CalculatorAction =
   | { type: 'setValue'; id: string; value: number }
   | { type: 'setYearlyCount'; id: string; value: number }
   | { type: 'addExpense'; id: string }
   | { type: 'removeExpense'; id: string }
   | { type: 'loadDemo' }
   | { type: 'loadFromLocalStorage', state: CalculatorStateLocalStorage | null }
   | { type: 'reset' }
   | { type: 'setTaxDetailsOpen'; open: boolean }
   | { type: 'loadScenario'; snapshot: ScenarioSnapshotInputs; scenario: LoadedScenario }

export function createInitialCalculatorState(catalog: Expense[] = expenses): CalculatorState {
   return {
      formValues: getEmptyCalculatorFormValues(catalog),
      formYearlyCounts: getDefaultYearlyCountValuess(catalog),
      activeExpenseIds: [],
      taxDetailsOpen: false,
      currentScenario: null,
   }
}

export function calculatorReducer(state: CalculatorState, action: CalculatorAction): CalculatorState {
   switch (action.type) {
      case 'setValue':
         return { ...state, formValues: { ...state.formValues, [action.id]: action.value } }
      case 'setYearlyCount':
         return { ...state, formYearlyCounts: { ...state.formYearlyCounts, [action.id]: action.value } }
      case 'addExpense':
         if (state.activeExpenseIds.includes(action.id)) {
            return state
         }
         return { ...state, activeExpenseIds: [...state.activeExpenseIds, action.id] }
      case 'removeExpense':
         return {
            ...state,
            formValues: { ...state.formValues, [action.id]: 0 },
            formYearlyCounts: { ...state.formYearlyCounts, [action.id]: 1 },
            activeExpenseIds: state.activeExpenseIds.filter(id => id !== action.id),
         }
      case 'loadDemo':
         return {
            ...state,
            formValues: getDefaultCalculatorFormValues(expenses),
            formYearlyCounts: getDefaultYearlyCountValuess(expenses),
            activeExpenseIds: getDemoActiveExpenseIds(expenses),
            taxDetailsOpen: true,
            currentScenario: null,
         }
      case 'loadFromLocalStorage':
         if (!action.state) {
            return state
         }

         return {
            ...state,
            formValues: action.state.formValues,
            formYearlyCounts: action.state.formYearlyCounts,
            activeExpenseIds: action.state.activeExpenseIds,
            taxDetailsOpen: action.state.taxDetailsOpen,
            currentScenario: null,
         }
      case 'reset':
         return {
            ...state,
            formValues: getEmptyCalculatorFormValues(expenses),
            formYearlyCounts: getDefaultYearlyCountValuess(expenses),
            activeExpenseIds: [],
            taxDetailsOpen: false,
            currentScenario: null,
         }
      case 'loadScenario':
         return {
            ...state,
            ...loadScenarioSnapshot(action.snapshot, expenses),
            currentScenario: action.scenario,
         }
      case 'setTaxDetailsOpen':
         return { ...state, taxDetailsOpen: action.open }
      default:
         return state
   }
}
