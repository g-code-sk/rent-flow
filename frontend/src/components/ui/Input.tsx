import { useId, type ChangeEvent, type FocusEvent, type InputHTMLAttributes, type ReactNode } from 'react'
import { FieldError, useFormContext } from '@/components/ui/Form'

export const inputBaseClassName =
   'border border-stone-300 bg-white text-stone-900 tabular-nums outline-none ring-teal-900/20 focus:border-teal-800 focus:ring-2 aria-invalid:border-rose-800'

export const inputVariantClassNames = {
   compact: 'w-[6.5rem] rounded-md px-2.5 py-1 text-left text-sm',
   field: 'mt-1.5 w-full rounded-lg px-3 py-2.5',
} as const

export type InputVariant = keyof typeof inputVariantClassNames

export const inputClassName = `${inputBaseClassName} ${inputVariantClassNames.compact}`

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
   variant?: InputVariant
   label?: ReactNode
   labelClassName?: string
   error?: string
   hint?: string
}

export function Input({
   variant = 'compact',
   className = '',
   name,
   value,
   onChange,
   onBlur,
   label,
   labelClassName = 'block text-sm font-medium text-stone-700',
   error,
   hint,
   'aria-describedby': ariaDescribedBy,
   ...props
}: InputProps) {
   const form = useFormContext()
   const hintId = useId()
   const errorId = useId()
   const bound = Boolean(form && name)
   const fieldError = bound && name ? form?.error(name) : undefined
   const message = bound ? fieldError : error
   const classes = [inputBaseClassName, inputVariantClassNames[variant], className].filter(Boolean).join(' ')
   const describedBy = [ariaDescribedBy, message ? errorId : undefined, hint ? hintId : undefined].filter(Boolean).join(' ')

   function handleChange(event: ChangeEvent<HTMLInputElement>) {
      if (bound && name) {
         form?.setValue(name, event.target.value)
      }
      onChange?.(event)
   }

   function handleBlur(event: FocusEvent<HTMLInputElement>) {
      if (bound && name) {
         form?.touch(name)
      }
      onBlur?.(event)
   }

   const showFieldError = variant === 'field' && (bound || Boolean(message))

   const inputComponent = (
      <>
         <input
            name={name}
            className={classes}
            value={bound && name ? String(form?.values[name] ?? '') : value}
            onChange={handleChange}
            onBlur={handleBlur}
            {...props}
            aria-invalid={message ? true : undefined}
            aria-describedby={describedBy || undefined}
         />
         {showFieldError ? <FieldError id={errorId} message={message} /> : null}
         {hint ? (
            <span id={hintId} className="mt-1 block text-xs font-normal leading-relaxed text-stone-500">
               {hint}
            </span>
         ) : null}
      </>
   )

   if (!label) {
      return inputComponent
   }

   return (
      <label className={labelClassName}>
         {label}
         {inputComponent}
      </label>
   )
}
