import { ExpenseType, type Expense } from '../expenses'
import type { CalculatorFormValues, CalculatorFormYearlyCountValuess } from './calculatorTypes'

export const MONTHS_PER_YEAR = 12
export const TAX_ALLOWANCE = 500
export const INCOME_TAX_RATE = 0.19
export const HEALTH_INSURANCE_RATE = 0.15

type FormSummary = Record<string, number>

export const calculatorFormService = {
   getEmptyCalculatorFormValues,
   getDefaultCalculatorFormValues,
   getDemoActiveExpenseIds,
   calculateSummary,
   getDefaultYearlyCountValuess,
   calculateMonthlyAmount,
   getInputUnit,
}

export function getEmptyCalculatorFormValues(expenses: Expense[]): CalculatorFormValues {
   const form: CalculatorFormValues = {
      rentMonthly: 0,
   }

   expenses.forEach(expense => {
      form[expense.id] = 0
   })

   return form
}

export function getDefaultCalculatorFormValues(expenses: Expense[]): CalculatorFormValues {
   const form: CalculatorFormValues = {
      rentMonthly: 750,
   }

   expenses.forEach(expense => {
      form[expense.id] = expense.defaultValue
   })

   return form
}

export function getDemoActiveExpenseIds(expenses: Expense[]): string[] {
   return expenses.filter(expense => expense.defaultValue > 0).map(expense => expense.id)
}

export function calculateSummary(formValues: CalculatorFormValues, yearlyCounts: CalculatorFormYearlyCountValuess, expenses: Expense[]) {
   const summary: FormSummary = {}

   expenses.forEach(expense => {
      summary[expense.id] = calculateMonthlyAmount(formValues.rentMonthly, formValues[expense.id], expense.type, yearlyCounts[expense.id])
   })

   return summary
}

export function getDefaultYearlyCountValuess(expenses: Expense[]): CalculatorFormYearlyCountValuess {
   const yearlyCounts: CalculatorFormYearlyCountValuess = {}

   expenses.forEach(expense => {
      yearlyCounts[expense.id] = 1
   })

   return yearlyCounts
}

export function calculateMonthlyAmount(rentMonthly: number, value: number, expenseType: ExpenseType, yearlyCount: number) {
   if (!rentMonthly || rentMonthly <= 0) {
      return 0
   }

   if (!value || value <= 0) {
      return 0
   }

   if (expenseType === ExpenseType.PERCENTAGE) {
      return rentMonthly * (value / 100)
   }

   if (expenseType === ExpenseType.MONTHLY) {
      return value
   }

   if (expenseType === ExpenseType.YEARLY) {
      return value / MONTHS_PER_YEAR
   }

   if (expenseType === ExpenseType.EXACT) {
      return (value * yearlyCount) / MONTHS_PER_YEAR
   }

   return 0
}

export function getInputUnit(expenseType: ExpenseType) {
   if (expenseType === ExpenseType.PERCENTAGE) {
      return '% z nájmu'
   }

   if (expenseType === ExpenseType.MONTHLY) {
      return 'EUR / mesiac'
   }

   if (expenseType === ExpenseType.YEARLY) {
      return 'EUR / rok'
   }

   if (expenseType === ExpenseType.EXACT) {
      return 'EUR'
   }

   return ''
}
