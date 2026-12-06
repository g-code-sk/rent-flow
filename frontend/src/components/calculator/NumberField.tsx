import { Input } from '@/components/ui/Input'
import { parseAmount } from '@/lib/utils'

type NumberFieldProps = {
   label: string
   value: number
   onChange: (value: number) => void
   min?: number
   max?: number
   step?: number
   placeholder?: string
   emptyWhenZero?: boolean
}

export function NumberField({ label, value, onChange, min = 0, max, step = 1, placeholder, emptyWhenZero }: NumberFieldProps) {
   return (
      <Input
         label={label}
         variant="field"
         type="number"
         min={min}
         max={max}
         step={step}
         placeholder={placeholder}
         value={emptyWhenZero && value === 0 ? '' : value}
         onChange={e => onChange(parseAmount(e.target.value))}
      />
   )
}
