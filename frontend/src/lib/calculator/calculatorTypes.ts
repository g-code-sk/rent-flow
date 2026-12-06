export type CalculatorFormValues = {
   rentMonthly: number
} & Record<string, number>

export type CalculatorFormYearlyCountValuess = Record<string, number>

export type LoadedScenario = {
   id: string
   name: string
   propertyId: string
   propertyName: string
}

export type CalculatorState = {
   formValues: CalculatorFormValues
   formYearlyCounts: CalculatorFormYearlyCountValuess
   activeExpenseIds: string[]
   taxDetailsOpen: boolean
   currentScenario: LoadedScenario | null
}

export type CalculatorStateLocalStorage = {
   formValues: CalculatorFormValues
   formYearlyCounts: CalculatorFormYearlyCountValuess
   activeExpenseIds: string[]
   taxDetailsOpen: boolean
}

export type ScenarioSnapshotInputs = {
   formValues: Record<string, number>
   formYearlyCounts: Record<string, number>
   activeExpenseIds: string[]
}
