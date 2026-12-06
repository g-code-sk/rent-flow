import { useId, type ChangeEvent, type FocusEvent, type ReactNode, type SelectHTMLAttributes } from 'react'
import { FieldError, useFormContext } from '@/components/ui/Form'
import { inputBaseClassName, inputVariantClassNames, type InputVariant } from '@/components/ui/Input'

export type SelectOption = {
   key: string
   value: string
}

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> & {
   variant?: InputVariant
   label?: ReactNode
   labelClassName?: string
   error?: string
   hint?: string
   options: SelectOption[]
}

export function Select({
   variant = 'field',
   className = '',
   name,
   value,
   onChange,
   onBlur,
   label,
   labelClassName = 'block text-sm font-medium text-stone-700',
   error,
   hint,
   options,
   'aria-describedby': ariaDescribedBy,
   ...props
}: SelectProps) {
   const form = useFormContext()
   const hintId = useId()
   const errorId = useId()
   const bound = Boolean(form && name)
   const fieldError = bound && name ? form?.error(name) : undefined
   const message = bound ? fieldError : error
   const classes = [inputBaseClassName, inputVariantClassNames[variant], className].filter(Boolean).join(' ')
   const describedBy = [ariaDescribedBy, message ? errorId : undefined, hint ? hintId : undefined].filter(Boolean).join(' ')

   function handleChange(event: ChangeEvent<HTMLSelectElement>) {
      if (bound && name) {
         form?.setValue(name, event.target.value)
      }
      onChange?.(event)
   }

   function handleBlur(event: FocusEvent<HTMLSelectElement>) {
      if (bound && name) {
         form?.touch(name)
      }
      onBlur?.(event)
   }

   const showFieldError = variant === 'field' && (bound || Boolean(message))

   const selectComponent = (
      <>
         <select
            name={name}
            className={classes}
            value={bound && name ? String(form?.values[name] ?? '') : value}
            onChange={handleChange}
            onBlur={handleBlur}
            {...props}
            aria-invalid={message ? true : undefined}
            aria-describedby={describedBy || undefined}
         >
            {options.map(option => (
               <option key={option.key} value={option.key}>
                  {option.value}
               </option>
            ))}
         </select>
         {showFieldError ? <FieldError id={errorId} message={message} /> : null}
         {hint ? (
            <span id={hintId} className="mt-1 block text-xs font-normal leading-relaxed text-stone-500">
               {hint}
            </span>
         ) : null}
      </>
   )

   if (!label) {
      return selectComponent
   }

   return (
      <label className={labelClassName}>
         {label}
         {selectComponent}
      </label>
   )
}
