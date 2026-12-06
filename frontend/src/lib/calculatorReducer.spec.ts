import { calculatorReducer } from './calculator/calculatorReducer'
import type { CalculatorState } from './calculator/calculatorTypes'

const loadedScenario = {
   id: 'scenario-1',
   name: 'Základný scenár',
   propertyId: 'property-1',
   propertyName: 'Byt Ružinov',
}

function startedCalculator(): CalculatorState {
   return {
      formValues: { rentMonthly: 1, electricity: 50 },
      formYearlyCounts: { electricity: 1 },
      activeExpenseIds: ['electricity'],
      taxDetailsOpen: true,
      loadedScenario: null,
   }
}

describe('calculatorReducer', () => {
   it('loads a saved snapshot into calculator state and marks that scenario active', () => {
      const next = calculatorReducer(startedCalculator(), {
         type: 'loadScenario',
         snapshot: {
            formValues: { rentMonthly: 640, vacancyReservePercent: 8, notReal: 9 },
            formYearlyCounts: { vacancyReservePercent: 3, notReal: 2 },
            activeExpenseIds: ['vacancyReservePercent', 'notReal'],
         },
         scenario: loadedScenario,
      })

      expect(next.formValues.rentMonthly).toBe(640)
      expect(next.formValues.vacancyReservePercent).toBe(8)
      expect(next.formValues.electricity).toBe(0)
      expect(next.formValues).not.toHaveProperty('notReal')
      expect(next.formYearlyCounts.vacancyReservePercent).toBe(3)
      expect(next.formYearlyCounts.electricity).toBe(1)
      expect(next.activeExpenseIds).toEqual(['vacancyReservePercent'])
      expect(next.taxDetailsOpen).toBe(true)
      expect(next.loadedScenario).toEqual(loadedScenario)
   })
})
